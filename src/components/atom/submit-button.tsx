"use client";

import { ButtonProps } from "@nextui-org/react";
import { Button } from ".";
import { useFormStatus } from "react-dom";

export default function SubmitButton({
  isDisabled = undefined,
  isLoading = undefined,
  ...props
}: ButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      isDisabled={isDisabled === undefined ? pending : isDisabled}
      isLoading={isLoading === undefined ? pending : isLoading}
      {...props}
    />
  );
}
