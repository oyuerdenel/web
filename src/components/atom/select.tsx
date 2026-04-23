import { extendVariants, Select as NextUISelect } from "@heroui/react";
import { ComponentProps } from "react";

const Select = extendVariants(NextUISelect, {
  variants: {
    variant: {
      flat: {
        trigger:`
          !bg-default-100
          transition-colors
          hover:!bg-default-200

          group-data-[focus-visible=true]:border-primary-500
          group-data-[focus-visible=true]:border-1
          group-data-[focus-visible=true]:border-primary-500
          group-data-[focus-visible=true]:hover:!bg-default-50

          group-data-[focus-visible=true]:ring-0

          group-data-[invalid=true]:hover:!bg-default-200
          group-data-[invalid=true]:group-data-[focus-visible=true]:!bg-default-50
          group-data-[invalid=true]:group-data-[focus-visible=true]:hover:!bg-default-50
          group-data-[invalid=true]:group-data-[focus-visible=true]:border-1
          group-data-[invalid=true]:group-data-[focus-visible=true]:border-danger

          group-data-[disabled=true]:opacity-80
          group-data-[disabled=true]:cursor-not-allowed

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