import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { formatMoney } from '../utils/helpers.js'

export default function Header({
  tripName,
  isOnline,
  budget,
  totalCost,
  scheduledCount,
  scheduledDayCount,
  remainingBudget,
  budgetUsagePercentage,
  currency,
  onCurrencyChange,
  onBudgetChange,
}) {
  const [budgetDraft, setBudgetDraft] = useState(null)
  const [theme, setTheme] = useState('Light')
  const [budgetError, setBudgetError] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.classList.toggle('light', theme === 'Light')
    root.classList.toggle('dark', theme === 'Dark')
  }, [theme])

  const nextTheme = theme === 'Light' ? 'Dark' : 'Light'
  let budgetUsage = 'Over budget'
  if (budgetUsagePercentage !== null) {
    budgetUsage = `${Math.round(budgetUsagePercentage)}%`
  } else if (budget === 0) {
    budgetUsage = 'Zero budget'
  }

  function saveBudget(event) {
    event.preventDefault()
    const amount =
      event.currentTarget.elements.namedItem('budget').valueAsNumber

    if (!Number.isFinite(amount) || amount < 0) {
      setBudgetError(true)
      event.currentTarget.elements.namedItem('budget').focus()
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

          <div className="space-y-1 text-sm">
            <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
              <p className="text-slate-600">
                {isOnline ? 'Online' : 'Offline'}
              </p>
              <div className="flex items-center gap-2 font-medium">
                Theme
                <button
                  type="button"
                  aria-label={theme + ' theme, switch to ' + nextTheme}
                  onClick={() => setTheme(nextTheme)}
                  className="w-16 rounded-md border border-slate-300 bg-slate-100 py-1.5 text-slate-600"
                >
                  {theme}
                </button>
              </div>
              <label className="flex items-center gap-2 font-medium">
                Currency
                <select
                  value={currency}
                  onChange={(event) => onCurrencyChange(event.target.value)}
                  aria-describedby="currency-demo-rates"
                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-slate-900"
                >
                  <option value="EGP">L.E.</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </label>
            </div>
            <p id="currency-demo-rates" className="text-xs text-slate-600">
              Fixed demo rates: 1 USD = 50 L.E. · 1 EUR = 55 L.E.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-4 border-t border-slate-200 pt-4 text-sm">
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <dt className="text-slate-600">Trip budget</dt>
              <dd className="font-semibold">{formatMoney(budget, currency)}</dd>
            </div>
            <div>
              <dt className="text-slate-600">Total estimated cost</dt>
              <dd className="font-semibold">
                {formatMoney(totalCost, currency)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">Remaining budget</dt>
              <dd className="font-semibold">
                {formatMoney(remainingBudget, currency)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">Scheduled days</dt>
              <dd className="font-semibold">{scheduledDayCount}</dd>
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
              max={100}
              value={Math.min(budgetUsagePercentage ?? 100, 100)}
              aria-valuetext={budgetUsage}
            />
          </label>
          <form
            onSubmit={saveBudget}
            noValidate
            className="flex flex-wrap items-end gap-2"
          >
            <label className="grid gap-1 font-medium">
              Edit budget (L.E., required)
              <input
                type="number"
                name="budget"
                min="0"
                step="any"
                required
                aria-invalid={budgetError}
                aria-describedby={budgetError ? 'budget-error' : undefined}
                value={budgetDraft ?? budget}
                onChange={(event) => {
                  setBudgetDraft(event.target.value)
                  setBudgetError(false)
                }}
                className="w-32 rounded-md border border-slate-300 bg-white px-2 py-1.5"
              />
            </label>
            <button
              type="submit"
              className="rounded-md bg-teal-800 px-3 py-1.5 font-medium text-white"
            >
              Save budget
            </button>
            {budgetError && (
              <p id="budget-error" role="alert" className="text-red-700">
                Enter a budget of zero or more.
              </p>
            )}
          </form>
        </div>
        <div role="status" aria-live="polite" aria-atomic="true">
          {remainingBudget < 0 && (
            <p className="mt-3 w-fit rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-950">
              Budget exceeded by {formatMoney(-remainingBudget, currency)}
            </p>
          )}
        </div>
      </div>
    </header>
  )
}

Header.propTypes = {
  tripName: PropTypes.string.isRequired,
  isOnline: PropTypes.bool.isRequired,
  budget: PropTypes.number.isRequired,
  totalCost: PropTypes.number.isRequired,
  scheduledCount: PropTypes.number.isRequired,
  scheduledDayCount: PropTypes.number.isRequired,
  remainingBudget: PropTypes.number.isRequired,
  budgetUsagePercentage: PropTypes.number,
  currency: PropTypes.oneOf(['EGP', 'USD', 'EUR']).isRequired,
  onCurrencyChange: PropTypes.func.isRequired,
  onBudgetChange: PropTypes.func.isRequired,
}
