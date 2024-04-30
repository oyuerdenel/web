import Link from "next/link";
import { useTranslations } from "next-intl";
import { commonColors, semanticColors } from "@nextui-org/theme";
import LogoIcon from "./logo-icon";

const LOGO_IMAGE_DIMENSION = 60;
export default function Logo() {
  const t = useTranslations("global");
  return (
    <Link href="/" className="inline-block relative">
      <LogoIcon
        width={LOGO_IMAGE_DIMENSION}
        height={LOGO_IMAGE_DIMENSION}
        className="hover:rotate-[120deg] ease-in-out duration-300 float-left fill-bogdPrimary"
      />
      <span className="ml-2.5 color-white box-border">
        <span className="text-[24px] uppercase font-bold leading-[70px]">
          {t("logo-name")}
        </span>
        <span className="text-[10px] uppercase font-normal leading-[10px] absolute bottom-[20px] right-0">
          {t("logo-slogan")}
        </span>
      </span>
    </Link>
  );
}
