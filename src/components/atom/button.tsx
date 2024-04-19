"use client";

import { Button as NextButton, ButtonProps } from "@nextui-org/react";
import { useTheme } from "next-themes";
import { useState } from "react";
import clsx from "clsx";
import borderColors from "./border-colors";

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
      className={clsx(
        className,
        theme?.includes("citizen")
          ? `border-b-4 bg-default rounded-none ${
              borderColors[color as string]
            } text-foreground`
          : null
      )}
      color={color}
      {...props}
    >
      {children}
    </NextButton>
  );
}
