
import { ReactNode } from "react";
import { IconType } from "react-icons/lib";
import { LuHome, LuSend } from "react-icons/lu";

export function getComponentForName(name: string): IconType {
  switch (name) {
    default:
    case "home":
      return LuHome;
    case "transaction":
      return LuSend;
  }
}
