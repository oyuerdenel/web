import React, { forwardRef } from "react";

import { useInput } from "@heroui/react";
import useDigitInput, { InputAttributes } from "react-digit-input";


export default function NumberInput({
  value,
  onChange,
  type = "text",
  length = 6,
  isInvalid = false,
}: {
  value: string;
  onChange: (value: string) => void;
  type?: React.HTMLInputTypeAttribute;
  length?: number;
  isInvalid?: boolean;
}) {
  const digits = useDigitInput({
    acceptedCharacters: /^[0-9]$/,
    length,
    value,
    onChange,
  });

  const hasValue = value.length > 0;
  const showInvalid = isInvalid && !hasValue;
  const className = "w-12 !text-xl text-center";

  return (
    <div 
    className="flex justify-start items-center is-filled gap-1"
    > 

      {digits.map((digitProps, index) => (
        <Input2fa
          key={index}
          className={className}
          name={`2fa-${index}`}
          inputMode="decimal"
          autoFocus={index === 0}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          type={type}
          isInvalid={showInvalid}
          {...digitProps}
        />
      ))}
    </div>
  );
}

const Input2fa = forwardRef(({ className, ...props }: any, ref): JSX.Element => {
  const { isInvalid, value, ...rest } = props;

  const hasValue = value && String(value).length > 0;

  const { getInputWrapperProps, getInputProps, domRef } = useInput({
    ...rest,
    isInvalid,
    classNames: {
      input: "w-8 text-center bg-transparent",
      inputWrapper: `
        items-center justify-center px-1 w-10
        border-1 rounded-md transition-colors
       ${
          isInvalid
            ? "border-danger"          
            : hasValue
            ? "border-success"         
            : "border-default-300"     
        }
      `,
    },
  });

  const { className: inputClassName } = getInputProps();

  return (
    <div
      {...getInputWrapperProps()}
      role="button"
      onClick={() => domRef.current?.focus()}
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
