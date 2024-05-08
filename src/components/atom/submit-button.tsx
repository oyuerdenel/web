"use client";

import { ButtonProps } from "@nextui-org/react";
import { Button } from ".";
import { useFormStatus } from "react-dom";

export default function SubmitButton({
  isDisabled = undefined,
  isLoading = undefined,
  color = "primary",
  ...props
}: ButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      color={color}
      isDisabled={isDisabled === undefined ? pending : isDisabled}
      isLoading={isLoading === undefined ? pending : isLoading}
      {...props}
    />
  );
}
