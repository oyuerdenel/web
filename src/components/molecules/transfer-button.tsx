"use client";

import { useRouter } from "next/navigation";
import HeaderButton from "./header-button";
import { useTranslations } from "next-intl";
import { semanticColors } from "@nextui-org/theme";
import { useTheme } from "next-themes";
import Transaction from "../svg/transaction";

export default function TransferButton() {
  const t = useTranslations("global");
  const router = useRouter();

  const { resolvedTheme } = useTheme();
  const semanticTheme = resolvedTheme?.includes("dark") ? "dark" : "light";
  return (
    <>
      <HeaderButton
        isIconOnly={false}
        color="primary"
        variant="solid"
        className="hidden md:flex"
        onPress={() => {
          router.push("/transfer");
        }}
        startContent={
          <Transaction
            className="fill-primary-foreground"
            fill={undefined}
          />
        }
      >
        {t("transfer").toUpperCase()}
      </HeaderButton>
      <HeaderButton color="primary" variant="solid" className="md:hidden">
        <Transaction
          className="fill-primary-foreground"
          fill={undefined}
        />
      </HeaderButton>
    </>
  );
}
