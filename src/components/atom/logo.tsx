import Link from "next/link";
import { useLocale } from "next-intl";
import LogoIcon from "./logo-icon";
import { semanticColors } from "@heroui/theme";
import { useTheme } from "next-themes";
import BanknameEN from "./logo-bankname-en";
import BanknameMN from "./logo-bankname-mn";
import { useEffect, useState } from "react";
const LOGO_IMAGE_DIMENSION = 35;
const LOGO_NAME_WIDTH = 130;
const LOGO_NAME_HEIGHT = 25;
export default function Logo({
  imageDimension = LOGO_IMAGE_DIMENSION,
  logoNameWidth = LOGO_NAME_WIDTH * 1.2,
  logoNameHeight = LOGO_NAME_HEIGHT * 1.2,
  className,
  fill,
}: {
  imageDimension?: number;
  logoNameWidth?: number;
  logoNameHeight?: number;
  className?: string;
  fill?: string;
}) {
  const locale = useLocale();
  const { resolvedTheme } = useTheme();
  const [semanticTheme, setSemanticTheme] = useState("light");

  useEffect(() => {
    setSemanticTheme(resolvedTheme?.includes("dark") ? "dark" : "light");
  }, [resolvedTheme])

  const LogoComponent = locale == "mn" ? BanknameMN : BanknameEN;

  return (
    <Link
      href="/accounts"
      className={`flex items-center justify-center flex-row gap-sm ${className ? className : ""
        }`}
    >
      <LogoIcon
        width={imageDimension}
        height={imageDimension}
        // @ts-ignore
        fill={fill || semanticColors[semanticTheme].default[900]}
        className="hover:rotate-[120deg] hover:drop-shadow-md ease-in-out duration-300 float-left origin-[50%_50%] leading-[50px]"
      />
      <LogoComponent
        width={logoNameWidth}
        height={logoNameHeight}
        // @ts-ignore
        fill={fill || semanticColors[semanticTheme].default[900]}
      />
    </Link>
  );
}
