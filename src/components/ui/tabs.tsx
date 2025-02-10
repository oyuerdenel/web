"use client"
import { Tabs as PrimitiveTabs, Tab as PrimitiveTab, extendVariants } from "@heroui/react";

/**
 * @see https://nextui.org/docs/customization/custom-variants
 * @see https://nextui.org/docs/components/tabs#data-attributes
 */
// "base"｜ "tabList"｜ "tab"｜ "tabContent"｜ "cursor" ｜ "panel", string>
const Tabs = extendVariants(PrimitiveTabs, {
  variants: { // <- modify/add variants
    color: {
      primary: { // <- add a new color variant
        tabList: [ // <- tab wrapper slot
          "p-sm",
        ],
        tab: [  // <- tab element slot
          "data-[hover-unselected=true]:bg-content1 data-[hover-unselected=true]:opacity-1 rounded-lg text-base",
        ],
        tabContent: [
          "flex flex-row items-center text-md space-x-xs",
          "group-data-[selected=true]:text-primary-foreground text-foreground"
        ],
        cursor: [
          "rounded-lg bg-content6"
        ]
      },
      secondary: { // <- add a new color variant
        tabList: [ // <- tab wrapper slot
          "p-sm bg-content2",
        ],
        tab: [  // <- tab element slot
          "data-[hover-unselected=true]:bg-background data-[hover-unselected=true]:opacity-1 rounded-lg text-base",
        ],
        tabContent: [
          "flex flex-row items-center text-md space-x-xs",
          "text-foreground group-data-[selected=true]:text-background"
        ],
        cursor: [
          "rounded-lg bg-foreground"
        ]
      },
    }
  },
  defaultVariants: {
    color: "primary",
    textSize: "base",
    removeLabel: true,
  },
});

export { Tabs };