import { useDebouncedCallback } from "use-debounce";
import { Input } from ".";
import { InputProps } from "@nextui-org/react";
import { ChangeEventHandler } from "react";

export type DebouncedInputProps = InputProps & {
  delay?: number;
  onValueChange?: (value: string) => void;
  onChange?: ChangeEventHandler;
};

export default function DebouncedInput({
  onChange,
  onValueChange,
  delay = 500,
  ...props
}: DebouncedInputProps) {
  const debouncedOnChange = useDebouncedCallback(onChange || (() => {}), delay);
  const debouncedOnValueChange = useDebouncedCallback(
    onValueChange || (() => {}),
    delay
  );

  return (
    //@ts-ignore
    <Input
      onValueChange={debouncedOnValueChange}
      onChange={debouncedOnChange}
      {...props}
    />
  );
}
