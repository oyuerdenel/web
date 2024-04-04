"use client";

import { Input as NextUIInput, InputProps } from "@nextui-org/react";
import { useTheme } from "next-themes";

export { type InputProps };

export default function Input({ children, ...props }: InputProps) {
  const { resolvedTheme } = useTheme();
  if (resolvedTheme === "irgen") {
  }
  return <NextUIInput {...props}>{children}</NextUIInput>;
}
