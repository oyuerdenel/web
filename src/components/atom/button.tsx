"use client";

import { Button as NextButton, ButtonProps } from "@heroui/react";
import { useTheme } from "next-themes";
import borderColors from "./border-colors";

/**
 * @deprecated use component/ui/button.tsx instead
 */
export default function Button({
  color,
  children,
  className,
  ...props
}: ButtonProps) {
  const { theme } = useTheme();
  if (!color && theme?.includes("citizen")) {
    color = "default";
  }

  return (
    <NextButton
      className={`citizen-light:border-b-4 citizen-light:bg-default citizen-light:rounded-none citizen-light:text-foreground citizen-light:${
        borderColors[color as string]
      } ${className}`}
      color={color}
      {...props}
    >
      {children}
    </NextButton>
  );
}
