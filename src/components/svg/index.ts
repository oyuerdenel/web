import { ReactNode } from "react";
import { IconType } from "react-icons/lib";
import {
  LuHome,
  LuSend,
  LuAlertCircle,
  LuClock,
  LuCalendarClock,
  LuClipboardList
} from "react-icons/lu";
import { IoEarthOutline } from "react-icons/io5";

export function getComponentForName(name: string | undefined): IconType | null {
  switch (name) {
    default:
      return null;
    case "home":
      return LuHome;
    case "transaction":
      return LuSend;
    case "verify":
      return LuAlertCircle;
    case "pending":
      return LuClock;
    case "history":
      return LuCalendarClock;
    case "international":
      return IoEarthOutline;
    case "bulk":
      return LuClipboardList;
  }
}
