"use client";

import { Button as NextButton, ButtonProps } from "@nextui-org/react";
import { useTheme } from "next-themes";
import { useState } from "react";
import clsx from "clsx";
import borderColors from "./border-colors";
import styles from "./button.module.css";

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
  var styles_ = styles;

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
