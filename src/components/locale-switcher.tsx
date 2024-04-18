"use client";

import Image from "next/image";
import { Button, ButtonGroup } from "@nextui-org/react";
import { useRouter, usePathname } from "@/i18n";
import { useLocale } from "next-intl";

const imgMng = require("@public/images/flag-mongolia-48.png");
const imgUsa = require("@public/images/flag-usa-48.png");
import { ReactNode } from "react";

export default function LocaleSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();

  const handleChange = (locale: string) => {
    router.push(pathname, { locale });
  };

  function LocaleButton({
    ownLocale,
    children,
    locale,
    ...props
  }: {
    ownLocale: string;
    locale: string;
    children: ReactNode;
  }) {
    return (
      <Button
        isIconOnly
        color={locale == ownLocale ? "primary" : "default"}
        className="p-0"
        disabled={locale == ownLocale}
        onPress={() => handleChange(ownLocale)}
        {...props}
      >
        {children}
      </Button>
    );
  }

  return (
    <div className="flex space-x-2">
      <ButtonGroup>
        <LocaleButton ownLocale="mn" locale={locale}>
          <Image src={imgMng} width={24} alt="Mongolian" />
        </LocaleButton>
        <LocaleButton ownLocale="en" locale={locale}>
          <Image src={imgUsa} width={24} alt="English (US)" />
        </LocaleButton>
      </ButtonGroup>
    </div>
  );
}
