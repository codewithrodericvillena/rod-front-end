import type { ComponentProps, ReactNode } from 'react';

type Props = {
  name: string;
  label: string;
  help?: ReactNode;
  /** The message for this field, for example from a server action. */
  error?: string;
  /** Any input type, or "textarea". */
  type?: string;
  rows?: number;
} & Omit<ComponentProps<'input'>, 'name' | 'type'>;

/** A labelled form field with its help text and error message. */
export function Field({ name, label, help, error, type = 'text', rows = 5, id = name, className = '', ...rest }: Props) {
  const shared = {
    id,
    name,
    className: `rod-input ${className}`,
    'aria-describedby': [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
    'aria-invalid': error ? true : undefined,
  };

  return (
    <div className="mb-6">
      <label className="mb-2 block font-bold" htmlFor={id}>
        {label}
      </label>
      {type === 'textarea' ? (
        <textarea {...(rest as ComponentProps<'textarea'>)} {...shared} rows={rows} />
      ) : (
        <input {...rest} {...shared} type={type} />
      )}
      {help && (
        <p id={`${id}-help`} className="mt-1 text-sm text-rod-muted">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-rod-danger">
          {error}
        </p>
      )}
    </div>
  );
}
