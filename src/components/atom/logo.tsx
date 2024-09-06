import Link from "next/link";
import { useTranslations } from "next-intl";
import LogoIcon from "./logo-icon";
import { semanticColors } from "@nextui-org/theme";
import { useTheme } from "next-themes";

const LOGO_IMAGE_DIMENSION = 35;
export default function Logo() {
  const t = useTranslations("global");
  const { resolvedTheme } = useTheme();
  const semanticTheme = resolvedTheme?.includes("dark") ? "dark" : "light";
  return (
    <Link
      href="/accounts"
      className="flex items-center justify-center h-[60px]"
    >
      <LogoIcon
        width={LOGO_IMAGE_DIMENSION}
        height={LOGO_IMAGE_DIMENSION}
        fill={semanticColors[semanticTheme].default[900]}
        className="hover:rotate-[120deg] hover:drop-shadow-md ease-in-out duration-300 float-left origin-[50%_50%] leading-[50px]"
      />
      <div className="ml-1 sm:ml-2.5 flex flex-col justify-center -mt-2 sm:-mt-1.5">
        <div className="text-2xl sm:text-5xl uppercase font-bold whitespace-nowrap">
          {t("logo-name")}
        </div>
        <div className="text-xs sm:text-[0.5625rem] uppercase font-normal self-end -mt-1 sm:-mt-1.5 whitespace-nowrap">
          {t("logo-slogan")}
        </div>
      </div>
    </Link>
  );
}
