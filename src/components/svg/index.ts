import { ReactNode } from "react";
import { IconType } from "react-icons/lib";
import { IoEarthOutline } from "react-icons/io5";
import { LuHome, LuSend, LuAlertCircle, LuClock, LuCalendarClock, LuClipboardList, LuPencil, LuBookmark, LuRecycle, LuSettings, LuLandmark, LuFileBarChart, LuCalculator, LuMapPin, LuContact, LuHelpCircle  } from "react-icons/lu";

export function getComponentForName(name: string | undefined): IconType | null {
  switch (name) {
    default:
      return null;
    case "accounts":
      return LuHome;
    case "transfer":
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
    case "pencil":
      return LuPencil;
    case "statement":
      return LuCalendarClock;
    case "bookmark":
      return LuBookmark;
    case "payment":
      return LuRecycle;
    case "purchased-loan":
      return LuLandmark;
    case "settings":
      return LuSettings;
    case "exchange-rate":
      return LuFileBarChart;
    case "calculator":
      return LuCalculator;
    case "locations":
      return LuMapPin;
    case "contact":
      return LuContact;
    case "FAQ":
      return LuHelpCircle;
  }
}
