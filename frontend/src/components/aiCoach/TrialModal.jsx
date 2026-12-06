import { Gift } from 'lucide-react'
import { useEffect } from 'react'

export default function TrialModal({ onClose }) {
  useEffect(() => {
    const closeOnEscape = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="trial-title"
        className="w-full max-w-sm rounded-3xl border border-line bg-charcoal p-6"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-volt/15 text-volt">
          <Gift className="h-5 w-5" strokeWidth={2} />
        </span>
        <h2 id="trial-title" className="mt-4 text-xl font-semibold tracking-tight">
          Your first 2 AI sessions are free
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-soft">
          Try two full sets with the AI Coach. After that, pick a plan to keep using it.
        </p>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="mt-6 h-12 w-full rounded-full bg-volt text-sm font-semibold text-ink transition hover:bg-volt-hi"
        >
          Start free session
        </button>
      </div>
    </div>
  )
}
