import React, { forwardRef } from "react";

import { useInput } from "@heroui/react";
import useDigitInput, { InputAttributes } from "react-digit-input";

export default function PasswordChange({
  value,
  onChange,
  type = "text",
}: {
  value: string;
  onChange: (value: string) => void;
  type?: React.HTMLInputTypeAttribute;
}) {
  const digits = useDigitInput({
    acceptedCharacters: /^[0-9]$/,
    length: 4,
    value,
    onChange,
  });

  const className = "w-12 !text-xl text-center";

  return (
    <div className="flex justify-start items-center is-filled gap-1">
      <Input2fa
        className={className}
        name="2fa1"
        inputMode="decimal"
        {...digits[0]}
        autoFocus
        autoComplete="one-time-code"
        type={type}
      />
      <Input2fa
        className={className}
        name="2fa2"
        inputMode="decimal"
        {...digits[1]}
        type={type}
      />
      <Input2fa
        className={className}
        name="2fa3"
        inputMode="decimal"
        {...digits[2]}
        type={type}
      />
      <Input2fa
        className={className}
        name="2fa4"
        inputMode="decimal"
        {...digits[3]}
        type={type}
      />
    </div>
  );
}

const Input2fa = forwardRef(({ className, ...props }: any, ref): JSX.Element => {
  const { getInputWrapperProps, getInputProps, domRef } = useInput({
    ...props,
    classNames: {
      input: "w-8 text-center bg-transparent",
      inputWrapper: "items-center justify-center px-1 w-10",
    },
  });

  const { className: inputClassName, ref: inputRef } = getInputProps();
  return (
    <div
      {...getInputWrapperProps()}
      role="button"
      onClick={() => {
        domRef.current?.focus();
      }}
    >
      <input
        {...props}
        ref={ref}
        className={`${inputClassName} ${className}`}
      />
    </div>
  );
});

Input2fa.displayName = "Input2fa";
