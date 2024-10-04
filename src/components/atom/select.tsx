import { extendVariants, Select as NextUISelect } from "@nextui-org/react";
import { useTheme } from "next-themes";

const Select = extendVariants(NextUISelect, {
  variants: {
    size: {
      md: {
        trigger: "h-12 min-h-12 py-1",
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
  compoundVariants: [],
});

export default Select;
