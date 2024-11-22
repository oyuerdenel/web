"use client";

import { useRouter, usePathname } from "@/i18n/routing";
import { useLocale } from "next-intl";

const imgMng = require("@public/images/flag-mongolia-48.png");
const imgUsa = require("@public/images/flag-usa-48.png");
import HeaderButton from "./molecules/header-button";
import { ButtonProps } from "@nextui-org/react";

export default function LocaleSwitcher(props: ButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();

  const handleToggle = () => {
    router.push(`${locale == "mn" ? "en" : "mn"}/${pathname}`);
  };

  return (
    <div className="flex space-x-2">
      <HeaderButton onPress={handleToggle} {...props}>
        <span>{locale.toUpperCase()}</span>
      </HeaderButton>
    </div>
  );
}
