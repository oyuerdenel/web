import { extendVariants, Tabs as PrimitiveTabs, Tab as PrimitiveTab} from "@nextui-org/react";
import { title } from "process";

/**
 * @see https://nextui.org/docs/customization/custom-variants
 * @see https://nextui.org/docs/components/tabs#data-attributes
 */
// "base"｜ "tabList"｜ "tab"｜ "tabContent"｜ "cursor" ｜ "panel", string>
const Tab = extendVariants(PrimitiveTab, {
  variants: { // <- modify/add variants
    color: {
      },
  },
});

export { Tab };