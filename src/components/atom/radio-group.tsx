import { extendVariants, RadioGroup as NextUIRadio } from "@heroui/react";
import { ComponentProps } from "react";
import { CONTENT_LABEL_CLASS } from "./input";

const RadioGroup = extendVariants(NextUIRadio, {
  variants: {
    variant: {
      flat: {
        label: `${CONTENT_LABEL_CLASS} text-sm`,
        base: `
          rounded-lg
          ring-0
          transition-colors !bg-default-100
          hover:!bg-default-200
        `,
        wrapper:`
          gap-lg
        `
      }
    },
    size: {
      md: {
        base: "min-h-[3rem] p-md",
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "flat",
  },
  compoundVariants: [],
});

export default RadioGroup;
export type RadioGroupProps = ComponentProps<typeof RadioGroup>;