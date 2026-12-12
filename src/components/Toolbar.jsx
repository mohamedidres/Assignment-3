import PropTypes from 'prop-types'

export default function Toolbar({ categories }) {
  const secondaryButtonClass =
    'rounded-md border border-slate-300 bg-slate-100 px-3 py-2 font-medium text-slate-600'

  return (
    <section
      aria-label="Itinerary controls"
      className="flex flex-wrap items-end justify-between gap-4 rounded-md border border-slate-200 bg-white p-3 text-sm"
    >
      <div className="flex min-w-0 flex-wrap gap-3">
        <label className="grid min-w-0 gap-1 font-medium">
          Search activities
          <input
            type="search"
            disabled
            placeholder="Activity title or notes"
            className="w-full rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-slate-600 placeholder:text-slate-600 sm:w-60"
          />
        </label>
        <label className="grid gap-1 font-medium">
          Category
          <select
            disabled
            className="rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-slate-600"
          >
            <option>All categories</option>
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled
          className="rounded-md border border-teal-800 bg-teal-50 px-3 py-2 font-medium text-teal-800"
        >
          Add Day
        </button>
        <button type="button" disabled className={secondaryButtonClass}>
          Undo
        </button>
        <button type="button" disabled className={secondaryButtonClass}>
          Redo
        </button>
      </div>
    </section>
  )
}

Toolbar.propTypes = {
  categories: PropTypes.arrayOf(PropTypes.string).isRequired,
}
