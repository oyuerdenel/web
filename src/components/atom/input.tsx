"use client";

import { extendVariants, Input as NextUIInput } from "@nextui-org/react";
import { useTheme } from "next-themes";

const Input = extendVariants(NextUIInput, {
  variants: {
    variant: {
      bordered: {
        inputWrapper: "border-1",
      },
    },
  },
  defaultVariants: {},
  compoundVariants: [],
});

export default Input;
