import Link from "next/link";
import { useTranslations } from "next-intl";
import LogoIcon from "./logo-icon";

const LOGO_IMAGE_DIMENSION = 45;
export default function Logo() {
  const t = useTranslations("global"); 
  
  return (
    <Link href="/accounts" className="flex items-center justify-center h-[60px]">
      <LogoIcon
        width={LOGO_IMAGE_DIMENSION}
        height={LOGO_IMAGE_DIMENSION}
        fill={"fill-primary"}
        className="hover:rotate-[120deg] hover:drop-shadow-md ease-in-out duration-300 float-left origin-[50%_50%] leading-[50px]"
      />
      <span className="ml-2.5 inline-block relative -mt-[15px]">
        <span className="text-[24px] uppercase font-bold leading-[40px] ">
          {t("logo-name")}
        </span>
        <span className="text-[10px] uppercase font-normal leading-[0px] absolute right-0 bottom-0">
          {t("logo-slogan")}
        </span>
      </span>
    </Link>
  );
}
