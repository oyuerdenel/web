"use client";

import Image from "next/image";
import { Button, ButtonGroup } from "@nextui-org/react";
import { useRouter, usePathname } from "@/i18n";
import { useLocale } from "next-intl";

import imgMng from "@public/images/flag-mongolia-48.png";
import imgUsa from "@public/images/flag-usa-48.png";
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
        className="p-1"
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
      <ButtonGroup radius="sm" size="sm">
        <LocaleButton ownLocale="mn" locale={locale}>
          <Image src={imgMng} width={30} alt="Mongolian" />
        </LocaleButton>
        <LocaleButton ownLocale="en" locale={locale}>
          <Image src={imgUsa} width={30} alt="English (US)" />
        </LocaleButton>
      </ButtonGroup>
    </div>
  );
}
