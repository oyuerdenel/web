"use client";

import { extendVariants, Button as NextUIButton } from "@heroui/react";
import { useTheme } from "next-themes";

const Button = extendVariants(NextUIButton, {
  variants: {
    color: {
      grey: "bg-content2 font-semibold w-full"
    }
  },
  defaultVariants: {
    color: "grey",
    size: "md",
  },
});

export default Button;
