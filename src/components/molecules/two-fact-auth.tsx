import React, { forwardRef } from "react";

import { useInput } from "@heroui/react";
import useDigitInput, { InputAttributes } from "react-digit-input";

export default function TwoFactAuth({
  value,
  onChange,
  classNames,
  hasError
}: {
  value: string;
  onChange: (value: string) => void;
  classNames?: string;
  hasError?: boolean;
}) {
  const digits = useDigitInput({
    acceptedCharacters: /^[0-9]$/,
    length: 6,
    value,
    onChange,
  });

  const className = "w-12 !text-xl text-center";
  const wrapperClassName = `${hasError && "border-1 border-danger-100"}`;
  return (
    <div className={`flex justify-start items-center is-filled gap-1 ${classNames}`}>
      <Input2fa
        wrapperClassName={wrapperClassName}
        className={className}
        name="2fa1"
        inputMode="decimal"
        {...digits[0]}
        autoFocus
        autoComplete="one-time-code"
      />
      <Input2fa
        wrapperClassName={wrapperClassName}
        className={className}
        name="2fa2"
        inputMode="decimal"
        {...digits[1]}
        autoComplete="one-time-code"
      />
      <Input2fa
        wrapperClassName={wrapperClassName}
        className={className}
        name="2fa3"
        inputMode="decimal"
        {...digits[2]}
        autoComplete="one-time-code"
      />
      <Input2fa
        wrapperClassName={wrapperClassName}
        className={className}
        name="2fa4"
        inputMode="decimal"
        {...digits[3]}
        autoComplete="one-time-code"
      />
      <Input2fa
        wrapperClassName={wrapperClassName}
        className={className}
        name="2fa5"
        inputMode="decimal"
        {...digits[4]}
        autoComplete="one-time-code"
      />
      <Input2fa
        wrapperClassName={wrapperClassName}
        className={className}
        name="2fa6"
        inputMode="decimal"
        {...digits[5]}
        autoComplete="one-time-code"
      />
    </div>
  );
}

const Input2fa = forwardRef(({ className, wrapperClassName, ...props }: any, ref): JSX.Element => {
  const { getInputWrapperProps, getInputProps, domRef } = useInput({
    ...props,
    classNames: {
      input: "w-8 text-center bg-transparent",
      inputWrapper: `items-center justify-center px-1 w-10 ${wrapperClassName}`,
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

// declare module "react-digit-input" {
//   interface InputAttributes {
//     value: string | (readonly string[] & string) | undefined
//   }
// }
