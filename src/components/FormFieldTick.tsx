import React from 'react';
import { Check } from 'lucide-react';

interface FormFieldTickProps {
  show: boolean;
  label?: string;
  className?: string;
}

/**
 * Instant reassuring checkmark that pops in right inside a form input
 * as soon as the field value meets validation criteria.
 */
export const FormFieldTick: React.FC<FormFieldTickProps> = ({
  show,
  label = 'Valid input',
  className = '',
}) => {
  if (!show) return null;
  return (
    <span
      role="img"
      aria-label={label}
      className={`pointer-events-none inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500 text-white shadow-xs animate-tick-pop ${className}`}
    >
      <Check className="w-3 h-3 stroke-[3.2]" aria-hidden="true" />
    </span>
  );
};
