import Link from "next/link";
import { useLocale} from "next-intl";
import LogoIcon from "./logo-icon";
import { semanticColors } from "@nextui-org/theme";
import { useTheme } from "next-themes";
import BanknameEN from "./logo-bankname-en";
import BanknameMN from "./logo-bankname-mn";
const LOGO_IMAGE_DIMENSION = 35;
const LOGO_NAME_WIDTH = 300;
const LOGO_NAME_HEIGHT = 35;
export default function Logo() {
  const locale = useLocale();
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
      {locale == "mn" ? (
        <BanknameMN
          width={LOGO_NAME_WIDTH}
          height={LOGO_NAME_HEIGHT}
          fill={semanticColors[semanticTheme].default[900]}
        />
      ) : (
        <BanknameEN
          width={LOGO_NAME_WIDTH}
          height={LOGO_NAME_HEIGHT}
          fill={semanticColors[semanticTheme].default[900]}
        />
      )}
    </Link>
  );
}
