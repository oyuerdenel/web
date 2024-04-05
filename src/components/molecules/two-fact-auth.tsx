import React from "react";

import { Input } from "@nextui-org/react";
import useDigitInput, { InputAttributes } from "react-digit-input";

export default function TwoFactAuth({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const digits = useDigitInput({
    acceptedCharacters: /^[0-9]$/,
    length: 6,
    value,
    onChange,
  });

  const className = "w-12 !text-xl text-center";

  return (
    <div className="flex justify-between items-center is-filled">
      <input
        className={className}
        name="2fa1"
        inputMode="decimal"
        {...digits[0]}
        autoFocus
        autoComplete="one-time-code"
      />
      <input
        className={className}
        name="2fa2"
        inputMode="decimal"
        {...digits[1]}
      />
      <input
        className={className}
        name="2fa3"
        inputMode="decimal"
        {...digits[2]}
      />
      <input
        className={className}
        name="2fa4"
        inputMode="decimal"
        {...digits[3]}
      />
      <input
        className={className}
        name="2fa5"
        inputMode="decimal"
        {...digits[4]}
      />
      <input
        className={className}
        name="2fa6"
        inputMode="decimal"
        {...digits[5]}
      />
    </div>
  );
}

// declare module "react-digit-input" {
//   interface InputAttributes {
//     value: string | (readonly string[] & string) | undefined
//   }
// }