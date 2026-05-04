import { extendVariants, Select as NextUISelect } from "@heroui/react";
import { ComponentProps } from "react";
import { CONTENT_LABEL_CLASS } from "./input";

const Select = extendVariants(NextUISelect, {
  variants: {
    variant: {
      flat: {
        label: `${CONTENT_LABEL_CLASS} text-sm`,
        trigger: `
          !outline-none
          ring-0
          px-md transition-colors !bg-default-100
          hover:!bg-default-200

          data-[focus=true]:border-primary-500
          data-[focus=true]:border-1
          data-[focus=true]:border-primary-500
          data-[focus=true]:hover:!bg-default-50

          data-[focus-visible=true]:ring-0

          data-[invalid=true]:hover:!bg-default-200
          data-[invalid=true]:data-[focus=true]:!bg-default-50
          data-[invalid=true]:data-[focus=true]:hover:!bg-default-50
          data-[invalid=true]:data-[focus=true]:border-1
          data-[invalid=true]:data-[focus=true]:border-danger

          data-[disabled=true]:opacity-80
          data-[disabled=true]:cursor-not-allowed

          data-[readonly=true]:!bg-default/5
          data-[readonly=true]:!border-1
          data-[readonly=true]:!border-default-100
          data-[readonly=true]:cursor-default
        `,
        base: `
          !outline-none
          transition-colors
        `
      }
    },
    size: {
      md: {
        trigger: "h-12 min-h-12 py-1",
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "flat",
  },
  compoundVariants: [],
});

export default Select;
export type SelectProps = ComponentProps<typeof Select>;