import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Card from '../components/common/Card.jsx'
import { AI_RULES } from '../constants/aiRules.js'
import { findExercise } from '../constants/exercises.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useProfile } from '../context/ProfileContext.jsx'
import AppLayout from '../layouts/AppLayout.jsx'
import { loadPoseModel } from '../lib/pose.js'
import { saveWorkout } from '../lib/workouts.js'
import { RepCounter, readSides, smoothPoints, toSquarePoints } from '../utils/reps.js'
import { getTarget } from '../utils/workouts.js'

const MESSAGES = {
  camera: 'Starting the camera...',
  loading: 'Loading the AI model...',
  good: 'Good rep',
}

function speak(text) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text))
}

async function openCamera() {
  const portrait = window.innerHeight > window.innerWidth
  const options = portrait
    ? [
        { facingMode: 'user', aspectRatio: { exact: 3 / 4 }, height: { ideal: 640 }, resizeMode: 'none' },
        { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 640 } },
      ]
    : [{ facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }]

  let stream = null
  for (const video of [...options, true]) {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video, audio: false })
      break
    } catch (err) {
      if (err.name === 'NotAllowedError' || video === true) throw err
    }
  }
  await zoomOut(stream)
  return stream
}

async function zoomOut(stream) {
  const track = stream.getVideoTracks()[0]
  const zoom = track.getCapabilities?.().zoom
  if (!zoom) return
  try {
    await track.applyConstraints({ advanced: [{ zoom: zoom.min }] })
  } catch {
    // Some phones do not allow changing the zoom.
  }
}

function drawBody(canvas, view, bones, aspect, minVisibility) {
  const context = canvas.getContext('2d')
  context.clearRect(0, 0, canvas.width, canvas.height)
  if (!view) return

  const toPixel = (point) => [(point.x / aspect) * canvas.width, point.y * canvas.height]
  const seen = (...points) => points.every((point) => point.visibility > minVisibility)
  for (const joints of [view.left, view.right]) {
    if (joints) drawSide(context, joints, bones, toPixel, seen)
  }
}

function drawSide(context, joints, bones, toPixel, seen) {
  context.strokeStyle = '#c6ff3d'
  context.lineWidth = 6
  context.lineCap = 'round'
  bones.forEach(([from, to]) => {
    if (!seen(joints[from], joints[to])) return
    context.beginPath()
    context.moveTo(...toPixel(joints[from]))
    context.lineTo(...toPixel(joints[to]))
    context.stroke()
  })

  context.fillStyle = '#ffffff'
  Object.values(joints).forEach((point) => {
    if (!seen(point)) return
    context.beginPath()
    context.arc(...toPixel(point), 7, 0, Math.PI * 2)
    context.fill()
  })
}

export default function AiSession() {
  const { exerciseId } = useParams()
  const { user } = useAuth()
  const { goal, level } = useProfile()
  const exercise = findExercise(exerciseId)
  const rules = AI_RULES[exerciseId]

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const phaseRef = useRef('loading')
  const counterRef = useRef(null)
  const startedAtRef = useRef(null)

  const [phase, setPhase] = useState('loading')
  const [ratio, setRatio] = useState(16 / 9)
  const [countdown, setCountdown] = useState(3)
  const [message, setMessage] = useState(MESSAGES.camera)
  const [reps, setReps] = useState(0)
  const [noReps, setNoReps] = useState(0)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [saveError, setSaveError] = useState('')

  const target = exercise ? getTarget(exercise, goal, level).reps : 0

  function changePhase(next) {
    phaseRef.current = next
    setPhase(next)
  }

  useEffect(() => {
    const rules = AI_RULES[exerciseId]
    if (!rules) return
    counterRef.current = new RepCounter(rules)

    let stream = null
    let frameId = null
    let stopped = false
    let points = null
    let lastTime = -1

    function handleFrame(landmarker) {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas) return

      if (video.videoWidth > 0 && video.currentTime !== lastTime) {
        lastTime = video.currentTime
        const result = landmarker.detectForVideo(video, performance.now())
        const raw = result.landmarks[0]
        const aspect = video.videoWidth / video.videoHeight
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth
          canvas.height = video.videoHeight
          setRatio(aspect)
        }
        points = raw ? smoothPoints(points, toSquarePoints(raw, aspect)) : null

        const minVisibility = rules.minVisibility ?? 0.5
        const view = points ? readSides(points, rules.sides, rules.required, minVisibility) : null
        const reading = view ? rules.measure(view, points) : null
        drawBody(canvas, view, rules.bones, aspect, minVisibility)

        if (phaseRef.current === 'position' && reading) {
          changePhase('countdown')
        }

        if (phaseRef.current === 'live' && navigator.onLine) {
          if (!reading) {
            setMessage(rules.hidden)
          } else {
            const event = counterRef.current.update(reading)
            if (event) {
              const text = event === 'good' ? MESSAGES.good : rules.messages[event]
              setMessage(text)
              setReps(counterRef.current.reps)
              setNoReps(counterRef.current.noReps)
              speak(event === 'good' ? String(counterRef.current.reps) : text)
            }
          }
        }
      }

      frameId = requestAnimationFrame(() => handleFrame(landmarker))
    }

    async function start() {
      try {
        stream = await openCamera()
        if (stopped) return
        const video = videoRef.current
        video.srcObject = stream
        await video.play()
        setRatio(video.videoWidth / video.videoHeight)
      } catch (err) {
        if (stopped) return
        setError(
          err.name === 'NotAllowedError'
            ? 'Camera access was blocked. Allow the camera in your browser settings and try again.'
            : 'Could not start the camera. Check that no other app is using it.',
        )
        return
      }

      setMessage(MESSAGES.loading)
      try {
        const landmarker = await loadPoseModel()
        if (stopped) return
        changePhase('position')
        setMessage(rules.hidden)
        handleFrame(landmarker)
      } catch {
        if (!stopped) setError('Could not load the AI model. Check your internet and try again.')
      }
    }

    start()

    return () => {
      stopped = true
      cancelAnimationFrame(frameId)
      stream?.getTracks().forEach((track) => track.stop())
      window.speechSynthesis?.cancel()
    }
  }, [exerciseId, attempt])

  function retry() {
    setError('')
    setMessage(MESSAGES.camera)
    changePhase('loading')
    setAttempt((value) => value + 1)
  }

  useEffect(() => {
    if (phase !== 'countdown') return

    let value = 3
    speak('3')

    const timer = setInterval(() => {
      value -= 1
      if (value > 0) {
        setCountdown(value)
        speak(String(value))
        return
      }
      clearInterval(timer)
      startedAtRef.current = new Date().toISOString()
      changePhase('live')
      setMessage('Go')
      speak('Go')
    }, 1000)

    return () => clearInterval(timer)
  }, [phase])

  async function finish() {
    if (!navigator.onLine) return
    changePhase('saving')
    videoRef.current?.srcObject?.getTracks().forEach((track) => track.stop())

    if (reps > 0) {
      const { error: saveFailed } = await saveWorkout({
        userId: user.id,
        title: `AI ${exercise.name}`,
        goal,
        startedAt: startedAtRef.current,
        finishedAt: new Date().toISOString(),
        sets: [
          {
            exercise_id: exercise.id,
            exercise_name: exercise.name,
            position: 0,
            set_number: 1,
            reps,
          },
        ],
      })
      if (saveFailed) setSaveError(saveFailed)
    }

    changePhase('done')
  }

  if (!exercise || !rules) return <Navigate to="/ai-coach" replace />

  if (phase === 'done') {
    return (
      <AppLayout>
        <div className="mx-auto max-w-xl px-4 py-10 sm:px-8">
          <Card>
            <p className="text-xs font-semibold tracking-wider text-volt uppercase">Set complete</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{exercise.name}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/5 p-4">
                <p className="text-4xl font-semibold tabular-nums">{reps}</p>
                <p className="mt-1 text-sm text-mute">Good reps</p>
              </div>
              <div className="rounded-2xl bg-white/5 p-4">
                <p className="text-4xl font-semibold tabular-nums">{noReps}</p>
                <p className="mt-1 text-sm text-mute">Not counted</p>
              </div>
            </div>
            <p className={`mt-5 text-sm ${saveError ? 'text-danger' : 'text-soft'}`}>
              {saveError
                ? `Could not save: ${saveError}`
                : reps > 0
                  ? 'Saved to your workout history.'
                  : 'No reps counted, so nothing was saved.'}
            </p>
            <Link
              to="/ai-coach"
              className="mt-6 flex h-12 items-center justify-center rounded-full bg-volt text-sm font-semibold text-ink"
            >
              Back to AI Coach
            </Link>
          </Card>
        </div>
      </AppLayout>
    )
  }

  const isLive = phase === 'live'

  return (
    <AppLayout>
      <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-8 lg:py-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-volt uppercase">AI Coach</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{exercise.name}</h1>
          </div>
          <Link
            to="/ai-coach"
            className="flex h-11 items-center rounded-full bg-danger px-6 text-sm font-semibold text-white transition hover:bg-danger/85"
          >
            Cancel
          </Link>
        </div>

        <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div
            className={`relative mx-auto h-[calc(100dvh-14rem)] w-full overflow-hidden rounded-3xl bg-charcoal lg:aspect-(--ratio) lg:h-auto ${
              ratio < 1 ? 'lg:max-w-[480px]' : ''
            }`}
            style={{ '--ratio': ratio }}
          >
            <video
              ref={videoRef}
              muted
              playsInline
              className="h-full w-full -scale-x-100 object-cover lg:object-contain"
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 h-full w-full -scale-x-100 object-cover lg:object-contain"
            />

            {isLive && (
              <div className="absolute inset-x-3 top-3 flex items-center gap-2 lg:hidden">
                <span className="rounded-full bg-ink/80 px-4 py-2 text-xl font-semibold text-volt tabular-nums backdrop-blur">
                  {reps}
                  <span className="text-sm text-mute"> / {target}</span>
                </span>
                <span className="min-w-0 flex-1 truncate rounded-full bg-ink/80 px-4 py-2.5 text-center text-sm font-semibold text-paper backdrop-blur">
                  {message}
                </span>
              </div>
            )}

            {error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-ink/90 p-6 text-center text-sm text-danger">
                {error}
                <button
                  type="button"
                  onClick={retry}
                  className="h-11 rounded-full bg-volt px-6 text-sm font-semibold text-ink"
                >
                  Try again
                </button>
              </div>
            )}

            {!error && phase === 'countdown' && (
              <div className="absolute inset-0 flex items-center justify-center bg-ink/40">
                <span className="text-8xl font-semibold text-volt tabular-nums">{countdown}</span>
              </div>
            )}

            {!error && !isLive && phase !== 'countdown' && (
              <p className="absolute inset-x-4 bottom-4 rounded-full bg-ink/80 px-4 py-2 text-center text-sm text-paper backdrop-blur">
                {message}
              </p>
            )}
          </div>

          <Card className="flex flex-col">
            <p className="text-sm text-mute">Reps</p>
            <p className="mt-1 text-7xl font-semibold tabular-nums">
              {reps}
              <span className="text-2xl text-mute"> / {target}</span>
            </p>
            <p className="mt-2 text-sm text-mute">Not counted: {noReps}</p>

            <p
              className={`mt-6 rounded-2xl px-4 py-3 text-center text-lg font-semibold ${
                message === MESSAGES.good || message === 'Go' ? 'bg-volt/15 text-volt' : 'bg-white/5 text-paper'
              }`}
            >
              {isLive ? message : 'Get ready'}
            </p>
            {reps >= target && (
              <p className="mt-3 text-center text-sm text-teal">Target done. Finish when you are ready.</p>
            )}

            <button
              type="button"
              onClick={finish}
              disabled={!isLive}
              className="mt-auto h-12 w-full rounded-full bg-volt text-sm font-semibold text-ink disabled:opacity-40 max-lg:mt-6"
            >
              {phase === 'saving' ? 'Saving...' : 'Finish set'}
            </button>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
