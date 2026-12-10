import { useId, type ComponentPropsWithRef, type ReactNode } from "react";
import "./FormInput.css";

export type FormInputProps = Omit<ComponentPropsWithRef<"input">, "children"> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
};

export function FormInput({
  id,
  label,
  hint,
  error,
  className,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...inputProps
}: FormInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const description = [describedBy, hintId, errorId].filter(Boolean).join(" ");

  return (
    <div className="form-field">
      <label className="form-field__label" htmlFor={inputId}>{label}</label>
      <input
        {...inputProps}
        id={inputId}
        className={className ? `form-input ${className}` : "form-input"}
        aria-describedby={description || undefined}
        aria-invalid={errorId ? true : invalid}
      />
      {hintId && <span className="form-field__message" id={hintId}>{hint}</span>}
      {errorId && <span className="form-field__message form-field__message--error" id={errorId}>{error}</span>}
    </div>
  );
}
