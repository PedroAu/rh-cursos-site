import * as React from "react";
import { Check, Minus } from "lucide-react";

import { cn } from "@/lib/utils";

type CheckboxProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> & {
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, checked, indeterminate = false, onCheckedChange, disabled, ...props }, forwardedRef) => {
    const inputRef = React.useRef<HTMLInputElement>(null);

    React.useImperativeHandle(forwardedRef, () => inputRef.current as HTMLInputElement);

    React.useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    return (
      <span
        data-rh-component="checkbox-hit-area"
        className={cn(
          "relative inline-flex cursor-pointer items-center justify-center",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <input
          ref={inputRef}
          type="checkbox"
          className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          checked={checked}
          disabled={disabled}
          aria-checked={indeterminate ? "mixed" : checked}
          onChange={(event) => onCheckedChange?.(event.target.checked)}
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded-tk-input border border-tk-line bg-tk-surface text-tk-surface transition duration-200 ease-[var(--tk-ease)] ring-offset-tk-surface peer-focus-visible:ring-2 peer-focus-visible:ring-tk-focus peer-focus-visible:ring-offset-2",
            (checked || indeterminate) && "border-tk-brand bg-tk-brand",
            className
          )}
        >
          {indeterminate ? <Minus className="h-3.5 w-3.5" /> : null}
          {checked && !indeterminate ? <Check className="h-3.5 w-3.5" /> : null}
        </span>
      </span>
    );
  }
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
