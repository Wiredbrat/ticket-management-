import { ChevronDown } from 'lucide-react';

import { cn } from '../../utils/cn';

export default function FilterDropdown({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'All',
  className,
}) {
  return (
    <label className={cn('block', className)}>
      {label && <span className="sr-only">{label}</span>}
      <div className="relative">
        <select
          aria-label={label || placeholder}
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          className="form-input h-10 cursor-pointer appearance-none py-0 pl-3 pr-8 text-sm"
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
      </div>
    </label>
  );
}
