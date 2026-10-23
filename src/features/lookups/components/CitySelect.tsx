import type { SelectHTMLAttributes } from 'react';
import { Select } from '@/shared/ui/Form';
import { useCities } from '../queries';

interface CitySelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange'> {
  /** Plate code, or null for none. */
  value: number | null;
  onChange: (code: number | null) => void;
  /** The empty choice, e.g. "Şehir seç". */
  placeholder: string;
}

/**
 * The 81 provinces in Turkish alphabetical order; typing a name's first letters jumps to it. Takes the id / aria
 * attributes a Field gives its control.
 */
export function CitySelect({ value, onChange, placeholder, disabled, ...props }: CitySelectProps) {
  const { ready, byName } = useCities();

  return (
    <Select
      {...props}
      value={value ?? ''}
      disabled={disabled || !ready}
      onChange={(event) => onChange(event.target.value ? Number(event.target.value) : null)}
    >
      <option value="">{placeholder}</option>
      {byName.map((city) => (
        <option key={city.code} value={city.code}>
          {city.name}
        </option>
      ))}
    </Select>
  );
}
