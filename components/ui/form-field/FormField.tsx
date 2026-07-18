"use client";

import {
  Controller,
  type Control,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import Label from "@/components/form/Label";

interface FormFieldProps<TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>> {
  control: Control<TFieldValues>;
  name: TName;
  label?: React.ReactNode;
  hint?: string;
  render: (args: { field: ControllerRenderProps<TFieldValues, TName>; error?: string }) => React.ReactNode;
}

export function FormField<TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>>({
  control,
  name,
  label,
  hint,
  render,
}: FormFieldProps<TFieldValues, TName>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div>
          {label && <Label htmlFor={name}>{label}</Label>}
          {render({ field, error: fieldState.error?.message })}
          {fieldState.error ? (
            <p className="mt-1.5 text-xs text-error-500">{fieldState.error.message}</p>
          ) : (
            hint && <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{hint}</p>
          )}
        </div>
      )}
    />
  );
}
