import { extendVariants, Tabs as PrimitiveTabs, Tab as PrimitiveTab} from "@nextui-org/react";
import { title } from "process";

/**
 * @see https://nextui.org/docs/customization/custom-variants
 * @see https://nextui.org/docs/components/tabs#data-attributes
 */
// "base"｜ "tabList"｜ "tab"｜ "tabContent"｜ "cursor" ｜ "panel", string>
const Tab = extendVariants(PrimitiveTab, {
  variants: {
    color: {
      primary: {
        title: [
          "gap-2 group-data-[selected=true]:text-primary-foreground font-semibold text-foreground",
        ],
        cursor: [
          "rounded-lg bg-content6",
        ],
      },
      secondary: {
        title: [
          "flex flex-row items-center gap-2 text-base group-data-[selected=true]:text-foreground",
        ],
        tabList: [
          "p-sm bg-content2",
        ],
        tab: [
          "data-[hover-unselected=true]:bg-background data-[hover-unselected=true]:opacity-1 rounded-lg text-base",
        ],
        tabContent: [
          "text-foreground group-data-[selected=true]:text-background",
        ],
        cursor: [
          "rounded-lg bg-foreground",
        ],
      },
    },
  },
  defaultVariants: {
    color: "primary",
    textSize: "base",
    removeLabel: true,
  },
});

export { Tab };