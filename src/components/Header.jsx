import { useState } from 'react'
import PropTypes from 'prop-types'

export default function Header({
  tripName,
  budget,
  totalCost,
  scheduledCount,
  onBudgetChange,
}) {
  const [budgetDraft, setBudgetDraft] = useState(null)
  const percentUsed = Math.round((totalCost / budget) * 100)
  let budgetUsage = '0 L.E. limit'
  if (budget > 0) {
    budgetUsage = Number.isFinite(percentUsed)
      ? `${percentUsed}%`
      : 'over budget'
  }

  function saveBudget(event) {
    event.preventDefault()
    const amount =
      event.currentTarget.elements.namedItem('budget').valueAsNumber

    if (!Number.isFinite(amount) || amount < 0) {
      return
    }

    onBudgetChange(amount)
    setBudgetDraft(null)
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-teal-800">
              Smart Trip Planner
            </p>
            <h1 className="mt-1 text-xl font-semibold">{tripName}</h1>
          </div>

          <div className="flex flex-wrap items-end gap-3 text-sm">
            <p className="pb-2 text-slate-600">Online (placeholder)</p>
            <label className="grid gap-1 font-medium">
              Theme
              <select
                disabled
                className="rounded-md border border-slate-300 bg-slate-100 px-2 py-1.5 text-slate-600"
              >
                <option>Light</option>
                <option>Dark</option>
              </select>
            </label>
            <label className="grid gap-1 font-medium">
              Currency
              <select
                disabled
                className="rounded-md border border-slate-300 bg-slate-100 px-2 py-1.5 text-slate-600"
              >
                <option>L.E.</option>
                <option>USD</option>
                <option>EUR</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-4 border-t border-slate-200 pt-4 text-sm">
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <dt className="text-slate-600">Trip budget</dt>
              <dd className="font-semibold">
                {budget.toLocaleString('en-EG')} L.E.
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">Total estimated cost</dt>
              <dd className="font-semibold">
                {totalCost.toLocaleString('en-EG')} L.E.
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">Scheduled activities</dt>
              <dd className="font-semibold">{scheduledCount}</dd>
            </div>
          </dl>
          <label className="grid w-full max-w-64 gap-1 text-slate-600 sm:w-60">
            Budget used ({budgetUsage})
            <progress
              className="h-2 w-full accent-teal-800"
              max={budget || 1}
              value={
                budget === 0
                  ? Number(totalCost > 0)
                  : Math.min(totalCost, budget)
              }
            />
          </label>
          <form
            onSubmit={saveBudget}
            className="flex flex-wrap items-end gap-2"
          >
            <label className="grid gap-1 font-medium">
              Edit budget (L.E.)
              <input
                type="number"
                name="budget"
                min="0"
                step="any"
                required
                value={budgetDraft ?? budget}
                onChange={(event) => setBudgetDraft(event.target.value)}
                className="w-32 rounded-md border border-slate-300 bg-white px-2 py-1.5"
              />
            </label>
            <button
              type="submit"
              className="rounded-md bg-teal-800 px-3 py-1.5 font-medium text-white"
            >
              Save budget
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}

Header.propTypes = {
  tripName: PropTypes.string.isRequired,
  budget: PropTypes.number.isRequired,
  totalCost: PropTypes.number.isRequired,
  scheduledCount: PropTypes.number.isRequired,
  onBudgetChange: PropTypes.func.isRequired,
}
