import Link from "next/link";
import { useTranslations } from "next-intl";
import { commonColors, semanticColors } from "@nextui-org/theme";
import LogoIcon from "./logo-icon";

const LOGO_IMAGE_DIMENSION = 55;
export default function Logo() {
  const t = useTranslations("global");
  return (
    <Link href="/" className="flex-row relative h-[55px]">
      <LogoIcon
        width={LOGO_IMAGE_DIMENSION}
        height={LOGO_IMAGE_DIMENSION}
        className="hover:rotate-[120deg] hover:drop-shadow-md ease-in-out duration-300 float-left fill-bogdPrimary origin-[50%_50%] leading-[60px]"
      />
      <span className="ml-2.5 mt-[4px] inline-block">
        <span className="text-[24px] uppercase font-bold leading-[40px]">
          {t("logo-name")}
        </span>
        <span className="text-[10px] uppercase font-normal absolute right-0 bottom-0">
          {t("logo-slogan")}
        </span>
      </span>
    </Link>
    // <Link href="/" className="flex-row relative h-[55px]">
    //     <div className="font-bogdIcon text-[55px] font-normal leading-[60px] before:content-['\e90e'] hover:rotate-[120deg] ease-in-out duration-300 origin-[50%_50%] float-left text-foreground-800"></div>
    //     <span className="ml-2.5 mt-[4px] inline-block">
    //     <span className="text-[24px] uppercase font-bold leading-[40px]">
    //         {t("logo-name")}
    //     </span>
    //     <span className="text-[10px] uppercase font-normal absolute right-0 bottom-0">
    //         {t("logo-slogan")}
    //     </span>
    //     </span>
    // </Link>
  );
}
