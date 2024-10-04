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
    size: {
      md: {
        inputWrapper: "py-sm px-md h-12",
        innerWrapper: "pb-0"
      },
    },
  },
  defaultVariants: {
    size: "md"
  },
  compoundVariants: [],
});

export default Input;
