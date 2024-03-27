"use client";

import { Button as NextButton, ButtonProps } from "@nextui-org/react";
import { useTheme } from "next-themes";
import { useState } from "react";
import clsx from "clsx";
import borderColors from "./border-colors";

export default function Button({color,children,className,...props}: ButtonProps) {
  const { resolvedTheme } = useTheme();
  const [mounted] = useState(false);
  if (!color && resolvedTheme === "irgen") {
    color = "default";
  }
  if (!mounted){
    color = "default";
  }
  return (
    <NextButton
      className={clsx(
        className,
        resolvedTheme === "irgen"
          ? `border-b-4 bg-default ${borderColors[color]} text-foregroclund`
          : null
      )}
      color={color}
      {...props}
    >
      {children}
    </NextButton>
  );
}
