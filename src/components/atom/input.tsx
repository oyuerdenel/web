"use client";

import { extendVariants, Input as NextUIInput } from "@heroui/react";
import { useTheme } from "next-themes";

const Input = extendVariants(NextUIInput, {
  variants: {
    variant: {
      bordered: {
        inputWrapper: [
          "border-1",
        ],
        input: [
          "disabled:cursor-not-allowed",
        ],
      },
    },
    size: {
      md: {
        inputWrapper: "py-sm px-md h-md min-h-[2.5rem]",
        innerWrapper: "pb-0"
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "bordered",
  },
  compoundVariants: [],
});

export default Input;
