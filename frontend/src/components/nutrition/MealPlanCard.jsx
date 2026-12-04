import { Apple, Check, Coffee, Moon, UtensilsCrossed } from 'lucide-react'
import { MEAL_TYPES } from '../../constants/nutrition.js'
import { getMealPlan } from '../../utils/nutrition.js'
import Card from '../common/Card.jsx'
import PillButton from '../common/PillButton.jsx'

const MEAL_ICONS = { breakfast: Coffee, lunch: UtensilsCrossed, snack: Apple, dinner: Moon }

const GOAL_NOTES = {
  bulk: 'Bulk plan: bigger portions to help you build muscle.',
  cut: 'Cut plan: lighter portions and more protein to help you lose fat.',
}

function getMealLabel(value) {
  return MEAL_TYPES.find((mealType) => mealType.value === value).label
}

export default function MealPlanCard({ goal, date, calorieTarget, loggedFoods, onLog }) {
  const plan = getMealPlan(goal, date, calorieTarget)
  const isLogged = (meal) => loggedFoods.some((log) => log.meal === meal.meal && log.name === meal.name)
  const loggedCount = plan.meals.filter(isLogged).length

  return (
    <Card delay={0.04}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] text-volt uppercase">Today's meal plan</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
            {plan.calories.toLocaleString()} kcal
          </p>
          <p className="mt-1 text-sm text-mute">
            {GOAL_NOTES[goal] ?? GOAL_NOTES.bulk}
            {calorieTarget ? ` Sized for your ${calorieTarget.toLocaleString()} kcal target.` : ''}
          </p>
        </div>
        <p className="rounded-full bg-white/5 px-4 py-2 text-sm font-medium tabular-nums">
          {loggedCount} of {plan.meals.length} meals logged
        </p>
      </div>

      <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {plan.meals.map((meal, index) => {
          const logged = isLogged(meal)
          const Icon = MEAL_ICONS[meal.meal] ?? UtensilsCrossed

          return (
            <li
              key={`${meal.meal}-${index}`}
              className={`flex flex-col rounded-2xl border p-4 ${logged ? 'border-teal/40 bg-teal/5' : 'border-line bg-white/3'}`}
            >
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-volt/15 text-volt">
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </span>
                <p className="text-xs font-semibold tracking-[0.14em] text-mute uppercase">{getMealLabel(meal.meal)}</p>
              </div>

              <ul className="mt-3 flex-1 space-y-1 text-sm">
                {meal.name.split(', ').map((food) => (
                  <li key={food} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-mute" />
                    <span>{food}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex gap-2 text-xs tabular-nums">
                <span className="rounded-full bg-white/5 px-2.5 py-1">{meal.calories} kcal</span>
                <span className="rounded-full bg-white/5 px-2.5 py-1">Protein {meal.protein_g} g</span>
              </div>

              {logged ? (
                <span className="mt-3 flex h-10 items-center justify-center gap-1.5 rounded-full bg-teal/10 text-sm font-medium text-teal">
                  <Check className="h-4 w-4" strokeWidth={2.5} /> Logged
                </span>
              ) : (
                <PillButton variant="outline" size="small" className="mt-3 w-full" onClick={() => onLog(meal)}>
                  Log this meal
                </PillButton>
              )}
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
