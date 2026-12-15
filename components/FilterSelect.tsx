"use client";

/** A filter <select> that applies itself on change (the form still has a submit button without JavaScript). */
export function FilterSelect({ name, value, options, label, className = "" }: {
  name: string;
  value: string;
  options: { value: string; label: string }[];
  label: string;
  className?: string;
}) {
  return (
    <select
      name={name}
      defaultValue={value}
      aria-label={label}
      className={`field min-h-12 font-semibold ${className}`}
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
    >
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}
