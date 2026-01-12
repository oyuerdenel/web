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
      {digits.map((digitProps, idx) => {
        const isFilled = Boolean(digitProps.value);

        const wrapperClassName = hasError
          ? "border-1 border-danger-500"
          : isFilled
          ? "border-1 border-success-500"
          : "border-1 border-default-300";

        return (
          <Input2fa
            key={idx}
            wrapperClassName={wrapperClassName}
            className="w-12 !text-xl text-center"
            name={`2fa${idx + 1}`}
            inputMode="decimal"
            {...digitProps}
            autoComplete="one-time-code"
            autoFocus={idx === 0}
          />
        );
      })}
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
        ref={ref ?? inputRef}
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
