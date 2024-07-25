"use client";
import { User } from "next-auth";

import {
  Button,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenu,
  NavbarMenuItem,
  NavbarMenuToggle,
} from "@nextui-org/react";
import { useState } from "react";
import TransferButton from "../molecules/transfer-button";
import TokenTimer from "../molecules/token-timer";
import NavProfile from "../molecules/nav-profile";
import ThemeSwitcher from "../theme-switcher";
import SensitivityToggle from "../molecules/sensitivity-toggle";
import LocaleSwitcher from "../locale-switcher";
import Logo from "../atom/logo";
import { useTheme } from "next-themes";
import { CiDark, CiLight } from "react-icons/ci";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n";
import { useSensitivity } from "../context/sensitivity";
import { FiEyeOff, FiEye } from "react-icons/fi";

export default function Nav({
  navBarHeight,
  user,
}: {
  navBarHeight: number;
  user: User;
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { resolvedTheme, setTheme } = useTheme();
  const [themeType, setThemeType] = useState(undefined as string | undefined);
  const pathname = usePathname();
  const { isBlurred, setIsBlurred } = useSensitivity();

  const router = useRouter();

  const t = useTranslations("global");

  const handleToggleTheme = () => {
    if (!themeType && resolvedTheme?.includes("light")) {
      setTheme("dark");
      return;
    } else if (!themeType && !resolvedTheme?.includes("light")) {
      setTheme("light");
    }

    if (resolvedTheme?.includes("light")) setTheme(themeType + "-dark");
    else setTheme(themeType + "-light");
  };

  const locale = useLocale();

  return (
    <Navbar
      maxWidth={"full"}
      className={`bg-background rounded leading-[${navBarHeight}px] mx-2 mt-2 w-full`}
      style={{
        width: "calc(100% - 1rem)",
      }}
      classNames={{
        wrapper: "px-4 sm:px-6"
      }}
    >
      <NavbarContent justify="start">
        <NavbarMenuToggle
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          className="sm:hidden"
        />
        <Logo />
      </NavbarContent>
      <NavbarContent
        justify="end"
        className="mx-1 justify-end gap-1 md:gap-2 lg:gap-12"
      >
        <NavbarItem className="flex-initial">
          <TransferButton />
        </NavbarItem>
        <NavbarItem className="">
          <ul className="flex flex-initial flex-row gap-1 lg:gap-2">
            <NavbarItem>
              <TokenTimer />
            </NavbarItem>
            <NavbarItem className="align-middle">
              <NavProfile user={user} />
            </NavbarItem>
          </ul>
        </NavbarItem>
        <NavbarItem className="hidden sm:flex">
          <ul className="flex flex-initial flex-row gap-1 lg:gap-2">
            <NavbarItem>
              <ThemeSwitcher />
            </NavbarItem>
            <NavbarItem>
              <SensitivityToggle />
            </NavbarItem>
            <NavbarItem>
              <LocaleSwitcher />
            </NavbarItem>
          </ul>
        </NavbarItem>
      </NavbarContent>
      <NavbarMenu className="bg-background">
        <NavbarMenuItem key={`theme-item`}>
          <Button
            className="w-full text-start justify-start"
            variant="light"
            startContent={
              !resolvedTheme?.includes("light") ? (
                <CiLight className="text-base border-1 rounded-full w-6 h-6 p-1 border-default" />
              ) : (
                <CiDark className="text-base border-1 rounded-full w-6 h-6 p-1  border-default" />
              )
            }
            onPress={handleToggleTheme}
          >
            {t('change-theme')}
          </Button>
        </NavbarMenuItem>
        <NavbarMenuItem key={`sensitivity-item`}>
          <Button
            className="w-full text-start justify-start"
            variant="light"
            startContent={
              isBlurred ? (
                <FiEyeOff className="text-base border-1 rounded-full w-6 h-6 p-1 border-default" />
              ) : (
                <FiEye className="text-base border-1 rounded-full w-6 h-6 p-1  border-default" />
              )
            }
            onPress={() => {
              setIsBlurred(!isBlurred);
            }}
          >
            {isBlurred ? t("show-sensitive-info") : t("hide-sensitive-info")}
          </Button>
        </NavbarMenuItem>
        <NavbarMenuItem key={`locale-item`}>
          <Button
            className="w-full text-start justify-start"
            variant="light"
            startContent={
              <div className="text-tiny border-1 rounded-full w-6 h-6 p-1 border-default align-middle text-center">
                {locale.toUpperCase()}
              </div>
            }
            onPress={() => {
              router.push(pathname, { locale: locale == "mn" ? "en" : "mn" });
            }}
          >
            {t('change-locale')}
          </Button>
        </NavbarMenuItem>
      </NavbarMenu>
    </Navbar>
  );
}
