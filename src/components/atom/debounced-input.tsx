import { useDebouncedCallback } from "use-debounce";
import { Input } from ".";
import { InputProps } from "./input";
import { ChangeEventHandler } from "react";

export default function DebouncedInput({
  onChange,
  onValueChange,
  delay = 500,
  ...props
}: {
  delay?: number;
  onValueChange?: (value: string) => void;
  onChange?: ChangeEventHandler;
} & InputProps) {
  const debouncedOnChange = useDebouncedCallback(onChange || (() => {}), delay);
  const debouncedOnValueChange = useDebouncedCallback(
    onValueChange || (() => {}),
    delay
  );

  return (
    <Input
      onValueChange={debouncedOnValueChange}
      onChange={debouncedOnChange}
      {...props}
    />
  );
}
