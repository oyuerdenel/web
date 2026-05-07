"use client";
import { User } from "next-auth";

import {
  Button,
  Divider,
  Navbar,
  NavbarContent,
  NavbarItem,
  NavbarMenu,
  NavbarMenuItem,
  NavbarMenuToggle,
  cn,
} from "@heroui/react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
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
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useSensitivity } from "../context/sensitivity";
import { FiEyeOff, FiEye } from "react-icons/fi";
import Links, { MenuLink } from "@/lib/menu";
import { MdCurrencyExchange } from "react-icons/md";

import { semanticColors } from "@heroui/theme";
import { TbLocation } from "react-icons/tb";
import { getComponentForName } from "../svg";
import Logout from "../molecules/logout";

export default function Nav({
  navBarHeight,
  user,
  isCorporate,
  roles,
}: {
  navBarHeight: number;
  user: User;
  isCorporate: boolean;
  roles: string[];
}) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 25;
      if (scrolled !== isScrolled) {
        setIsScrolled(scrolled);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isScrolled]);

  const [isMenuOpen] = useState(false);

  const { resolvedTheme, setTheme } = useTheme();
  const [themeType] = useState(undefined as string | undefined);
  const pathname = usePathname();
  const { isBlurred, setIsBlurred } = useSensitivity();
  const semanticTheme = resolvedTheme?.includes("dark") ? "dark" : "light";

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

  const links = Links(isCorporate, roles, t);
  const drawerLinks = [
    {
      icon: MdCurrencyExchange,
      link: "/exrates",
      name: t("exrates.exchange-rates"),
    },
    {
      icon: TbLocation,
      link: "/locations",
      name: t("branches"),
    },
  ];

  return (
    <Navbar
      maxWidth={"full"}
      isBlurred={false}
      className={cn(
        `rounded leading-[${navBarHeight}px] mx-2 mt-2 w-full transition-colors duration-500`,
        isScrolled ? "backdrop-blur bg-background/40" : "bg-background"
      )}
      style={{
        width: "calc(100% - 1rem)",
      }}
      classNames={{
        wrapper: "px-4 sm:px-6",
      }}
    >
      <NavbarContent justify="start">
        <NavbarMenuToggle
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          className="sm:hidden"
        />
        <Logo className="h-[3.75rem]" />
      </NavbarContent>
      <NavbarContent
        justify="end"
        className="mx-1 justify-end gap-1 md:gap-2 lg:gap-12"
      >
        <NavbarItem className="flex-initial">
          <TransferButton />
        </NavbarItem>
        <NavbarItem className="">
          <ul className="flex flex-initial flex-row gap-1 lg:gap-2 items-center">
            <NavbarItem>
              <TokenTimer disableRefresh/>
            </NavbarItem>
            <NavbarItem className="align-middle">
              <NavProfile user={user} roles={roles}/>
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
            <NavbarItem>
              <Logout />
            </NavbarItem>
          </ul>
        </NavbarItem>
      </NavbarContent>
      <NavbarMenu className="bg-background gap-2 pt-6">
        {links.map((sections) =>
          sections.map((link) => {
            const ItemIcon = getComponentForName(link.icon);
            if (!link.link) return null;
            return (
              <NavbarMenuItem key={link.link} className={"px-0 -my-1"}>
                <Link
                  className={cn(
                    "p-2 rounded w-full inline-flex flex-row gap-lg hover:bg-content2",
                    pathname == link.link ? "bg-primary-200" : ""
                  )}
                  href={link.link}
                >
                  {!!ItemIcon && <ItemIcon size="1.3em" />}
                  {link.name}
                </Link>
              </NavbarMenuItem>
            );
          })
        )}
        <Divider className="my-2" />
        {drawerLinks.map((link) => (
          <NavbarMenuItem key={`menu-${link.name}`} className={"px-0 -my-1"}>
            <Link
              className={cn(
                "p-2 rounded w-full inline-flex flex-row gap-1.5 hover:bg-content2 items-center",
                pathname == link.link ? "bg-primary-200" : ""
              )}
              href={link.link}
            >
              <link.icon
                className="m-1"
                color={semanticColors[semanticTheme].default[700]}
              />
              {link.name}
            </Link>
          </NavbarMenuItem>
        ))}
        <Divider className="my-2" />
        <NavbarMenuItem key={`theme-item`} className={"-my-1"}>
          <Button
            className="w-full text-start justify-start p-2 rounded"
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
            {t("change-theme")}
          </Button>
        </NavbarMenuItem>
        <NavbarMenuItem key={`sensitivity-item`}>
          <Button
            className="w-full text-start justify-start p-2 rounded"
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
            className="w-full text-start justify-start p-2 rounded"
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
            {t("change-locale")}
          </Button>
        </NavbarMenuItem>
      </NavbarMenu>
    </Navbar>
  );
}
