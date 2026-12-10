import { useId, type ComponentPropsWithRef, type ReactNode } from "react";
import "./FormInput.css";

type FormSelectProps = Omit<ComponentPropsWithRef<"select">, "children" | "className"> & {
  label: ReactNode;
  children: ReactNode;
};

export function FormSelect({ id, label, children, ...props }: FormSelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  return (
    <div className="form-field">
      <label className="form-field__label" htmlFor={selectId}>{label}</label>
      <select className="form-input form-select" {...props} id={selectId}>{children}</select>
    </div>
  );
}
