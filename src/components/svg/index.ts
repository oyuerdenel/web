import { IconType } from "react-icons/lib";
import { IoEarthOutline } from "react-icons/io5";
import {
  LuSend,
  LuClock,
  LuCalendarClock,
  LuClipboardList,
  LuPencil,
  LuBookmark,
  LuRecycle,
  LuSettings,
  LuLandmark,
  LuCalculator,
  LuMapPin,
  LuContact,
  LuHouse,
  LuCircleAlert,
  LuFileChartColumnIncreasing,
  LuCircleHelp,
  LuSquareArrowOutUpRight
} from "react-icons/lu";
import EMongolia from "./e-mongolia";
import { GrLineChart } from "react-icons/gr";
export function getComponentForName(name: string | undefined): IconType | null {
  switch (name) {
    default:
      return null;
    case "accounts":
      return LuHouse;
    case "transfer":
      return LuSend;
    case "verify":
      return LuCircleAlert;
    case "pending":
      return LuClock;
    case "history":
      return LuCalendarClock;
    case "international":
      return IoEarthOutline;
    case "dbs":
      return null; // Temporary, as DBS icon is custom and not from react-icons
    case "bulk":
      return LuClipboardList;
    case "pencil":
      return LuPencil;
    case "statement":
      return LuCalendarClock;
    case "bookmark":
      return LuBookmark;
    case "ticket":
      return GrLineChart;
    case "payment":
      return LuRecycle;
    case "purchased-loan":
      return LuLandmark;
    case "settings":
      return LuSettings;
    case "exchange-rate":
      return LuFileChartColumnIncreasing;
    case "calculator":
      return LuCalculator;
    case "locations":
      return LuMapPin;
    case "contact":
      return LuContact;
    case "FAQ":
      return LuCircleHelp;
    case "emongolia-invoice":
      return EMongolia;
  }
}
