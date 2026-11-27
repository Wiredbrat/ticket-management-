import { RotateCcw } from 'lucide-react';

import SearchInput from '../common/SearchInput';
import FilterDropdown from '../common/FilterDropdown';
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../constants/tickets';

const sortOptions = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'updatedAt:desc', label: 'Recently updated' },
  { value: 'priority:desc', label: 'Highest priority' },
  { value: 'title:asc', label: 'Title A–Z' },
];

export default function TicketFilters({
  filters,
  onChange,
  showCategory = true,
  showDate = false,
  resultCount,
}) {
  const sortValue = `${filters.sortBy}:${filters.sortOrder}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput
          value={filters.search}
          onChange={(search) => onChange({ search, page: 1 })}
          placeholder="Search tickets…"
          className="sm:max-w-sm sm:flex-1"
        />
        <FilterDropdown
          label="Status"
          value={filters.status}
          onChange={(status) => onChange({ status, page: 1 })}
          options={STATUS_OPTIONS}
          placeholder="All statuses"
          className="sm:w-40"
        />
        <FilterDropdown
          label="Priority"
          value={filters.priority}
          onChange={(priority) => onChange({ priority, page: 1 })}
          options={PRIORITY_OPTIONS}
          placeholder="All priorities"
          className="sm:w-40"
        />
        <FilterDropdown
          label="Sort by"
          value={sortValue}
          onChange={(value) => {
            const [sortBy, sortOrder] = value.split(':');
            if (!sortBy) {
              onChange({ sortBy: 'createdAt', sortOrder: 'desc', page: 1 });
              return;
            }
            onChange({ sortBy, sortOrder, page: 1 });
          }}
          options={sortOptions}
          placeholder="Sort by"
          className="sm:w-44"
        />
      </div>

      {(showCategory || showDate) && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {showCategory && (
            <FilterDropdown
              label="Category"
              value={filters.category}
              onChange={(category) => onChange({ category, page: 1 })}
              options={CATEGORY_OPTIONS}
              placeholder="All categories"
              className="sm:w-48"
            />
          )}
          {showDate && (
            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor="date-from">
                Created from
              </label>
              <input
                id="date-from"
                type="date"
                value={filters.dateFrom || ''}
                max={filters.dateTo || undefined}
                onChange={(event) => onChange({ dateFrom: event.target.value, page: 1 })}
                className="form-input h-10 w-full py-0 text-xs sm:w-36"
              />
              <span className="text-xs text-slate-400">to</span>
              <label className="sr-only" htmlFor="date-to">
                Created to
              </label>
              <input
                id="date-to"
                type="date"
                value={filters.dateTo || ''}
                min={filters.dateFrom || undefined}
                onChange={(event) => onChange({ dateTo: event.target.value, page: 1 })}
                className="form-input h-10 w-full py-0 text-xs sm:w-36"
              />
            </div>
          )}
          <button
            type="button"
            onClick={() =>
              onChange({
                search: '',
                status: '',
                priority: '',
                category: '',
                dateFrom: '',
                dateTo: '',
                sortBy: 'createdAt',
                sortOrder: 'desc',
                page: 1,
              })
            }
            className="inline-flex h-10 items-center gap-1.5 self-start rounded-lg px-3 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          {typeof resultCount === 'number' && (
            <span className="ml-auto hidden text-xs text-slate-400 sm:block">
              {resultCount} total
            </span>
          )}
        </div>
      )}
    </div>
  );
}
