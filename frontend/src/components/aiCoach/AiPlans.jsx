import { CircleCheck, CircleX } from 'lucide-react'
import { useState } from 'react'
import { AI_PLANS } from '../../constants/aiPlans.js'

export default function AiPlans() {
  const [notice, setNotice] = useState('')

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-8 lg:py-12">
      <div className="mx-auto max-w-xl text-center">
        <span className="inline-block rounded-full border border-line px-3 py-1.5 text-xs text-soft">
          You have used your 2 free AI sessions
        </span>
        <h1 className="mt-4 text-[clamp(1.9rem,4.5vw,2.8rem)] leading-tight font-semibold tracking-[-0.04em]">
          Choose your AI Coach plan
        </h1>
        <p className="mt-2 text-sm text-mute">Live rep counting and form checks for every workout.</p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {AI_PLANS.map((plan) => {
          const Icon = plan.icon
          const isFree = plan.id === 'free'

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-3xl bg-charcoal p-6 ${
                plan.recommended ? 'border-[1.5px] border-volt max-sm:mt-3' : 'border border-line'
              }`}
            >
              {plan.recommended && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-volt px-3 py-1 text-[11px] font-bold tracking-wide whitespace-nowrap text-ink">
                  ★ RECOMMENDED
                </span>
              )}

              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-volt/15 text-volt">
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <h2 className="text-xl font-bold tracking-tight uppercase">{plan.name}</h2>
              </div>

              <p className="mt-4 min-h-[3.75rem] text-sm leading-relaxed text-soft">{plan.description}</p>

              <p className="mt-4 text-4xl font-bold tracking-[-0.04em] tabular-nums">
                {plan.price} <span className="text-sm font-medium tracking-normal text-mute">{plan.period}</span>
              </p>
              <p className="mt-1.5 min-h-5 text-sm text-volt">{plan.saving}</p>
              <p className="min-h-4 text-xs text-mute">{plan.billed}</p>

              <hr className="my-5 border-line" />

              <ul className="flex-1 space-y-3">
                {plan.features.map(([label, included, bold]) => (
                  <li key={label} className={`flex gap-2.5 text-sm ${included ? '' : 'text-mute'}`}>
                    {included ? (
                      <CircleCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-volt" strokeWidth={2} />
                    ) : (
                      <CircleX className="mt-0.5 h-[18px] w-[18px] shrink-0 text-mute" strokeWidth={2} />
                    )}
                    <span className={bold ? 'font-semibold' : ''}>{label}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={isFree}
                onClick={() => setNotice(`${plan.name} plan: online payment is coming soon.`)}
                className={`mt-6 h-12 w-full rounded-full text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                  plan.recommended ? 'bg-volt text-ink hover:bg-volt-hi' : 'border border-line hover:border-white/30'
                }`}
              >
                {isFree ? 'Used' : `Choose ${plan.name}`}
              </button>
            </div>
          )
        })}
      </div>

      <p className="mt-8 text-center text-xs text-mute" role="status">
        {notice || 'Online payment is coming soon. Prices are in Pakistani rupees.'}
      </p>
    </div>
  )
}
