"use client";

import { Input, InputProps } from "@nextui-org/react";
import { useTheme } from "next-themes";

export { type InputProps };

export default function bogdInput({ children, ...props }: InputProps) {
  const { resolvedTheme } = useTheme();
  if (resolvedTheme === "irgen") {
  }
  return <Input {...props}>{children}</Input>;
}
