"use client";

import { extendVariants, Input as NextUIInput } from "@heroui/react";
import { useTheme } from "next-themes";

const Input = extendVariants(NextUIInput, {
  variants: {
    variant: {
      bordered: {
        inputWrapper: [
          "!h-[46px] border-1 border-content3",
          "hover:border-1 hover:border-content6",
          "group-data-[focus=true]:border-content3 border-1",
        ],
        input: "disabled:cursor-not-allowed font-semibold text-sm placeholder:font-normal",
        label: "text-sm text-content6",
      },
      flat: {
        inputWrapper: [
          "bg-content2 !h-[46px]",
          "hover:bg-content3",
          "focus-within:bg-content6",
        ],
        input:[
          "disabled:cursor-not-allowed placeholder:font-normal",
          "text-foreground font-semibold text-sm hover:bg-content1"
        ],
        label: "text-sm text-content6",
      }
    },
    size: {
      md: {
        inputWrapper: "px-md min-h-[2.5rem] h-[50px]",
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
