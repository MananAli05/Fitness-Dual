import { PoseLandmarker } from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import MODEL_URL from '../assets/models/pose_landmarker_lite.task?url'

let loading = null

async function createLandmarker(delegate) {
  return PoseLandmarker.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: { modelAssetPath: MODEL_URL, delegate },
      runningMode: 'VIDEO',
      numPoses: 1,
    },
  )
}

async function testRun(landmarker) {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  landmarker.detectForVideo(canvas, performance.now())
  return landmarker
}

export function loadPoseModel() {
  if (!loading) {
    loading = createLandmarker('GPU')
      .then(testRun)
      .catch(() => createLandmarker('CPU'))
    loading.catch(() => {
      loading = null
    })
  }
  return loading
}
