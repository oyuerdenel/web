import Link from "next/link";
import { useTranslations } from "next-intl";
import LogoIcon from "./logo-icon";
import { semanticColors } from "@nextui-org/theme";
import { useTheme } from "next-themes";
import Image from "next/image";
import LogoImage from "@public/images/logo_1.png"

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
      <Image alt="Bank Logo" src={LogoImage} />
    </Link>
  );
}
