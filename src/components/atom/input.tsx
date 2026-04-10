"use client";

import { extendVariants, Input as NextUIInput } from "@heroui/react";
import { ComponentProps } from "react";

export const CONTENT_LABEL_CLASS = "!text-content6";
const Input = extendVariants(NextUIInput, {
  variants: {
    variant: {
      bordered: {
        inputWrapper: [
          "!h-[46px] border-1 border-content3",
          "hover:border-1 hover:border-content6",
          "group-data-[focus=true]:border-content3 border-1",
        ],
        input:
          "disabled:cursor-not-allowed font-semibold text-sm placeholder:font-normal",
        label: "text-sm text-content6",
      },
      flat: {
        label: `${CONTENT_LABEL_CLASS} text-sm`,
        input: "text-md !text-foreground-500",
        innerWrapper: "h-[3rem] min-h-[3rem] pb-[0.25rem]",
        inputWrapper: `
          !outline-none
          ring-0
          px-md transition-colors !bg-default-100
          hover:!bg-default-200

          group-data-[focus=true]:border-primary-500
          group-data-[focus=true]:border-1
          group-data-[focus=true]:border-primary-500
          group-data-[focus=true]:hover:!bg-default-50

          group-data-[focus-visible=true]:ring-0

          group-data-[invalid=true]:hover:!bg-default-200
          group-data-[invalid=true]:group-data-[focus=true]:!bg-default-50
          group-data-[invalid=true]:group-data-[focus=true]:hover:!bg-default-50
          group-data-[invalid=true]:group-data-[focus=true]:border-1
          group-data-[invalid=true]:group-data-[focus=true]:border-danger

          group-data-[disabled=true]:opacity-80
          group-data-[disabled=true]:cursor-not-allowed

          group-data-[readonly=true]:!bg-default/5
          group-data-[readonly=true]:!border-1
          group-data-[readonly=true]:!border-default-100
          group-data-[readonly=true]:cursor-default
        `,
      },
    },
    size: {
      md: {
        inputWrapper: "px-md min-h-[3rem] h-[3rem]",
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "flat",
  },
  compoundVariants: [],
});
export type InputProps = ComponentProps<typeof Input>;
export default Input;
