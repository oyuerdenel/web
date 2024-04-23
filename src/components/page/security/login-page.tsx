"use client";

import LoginForm from "@/components/page/security/login-form";
import { ThemeSwitcher } from "@/components";
import React, { useEffect } from "react";

import Logo from "@/components/atom/logo";
import LocaleSwitcher from "@/components/locale-switcher";
const { version } = require("../../../../package.json");

import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Link,
  Tab,
  Tabs,
} from "@nextui-org/react";
import {
  BiUserCheck,
  BiHomeSmile,
  BiPhoneCall,
  BiLogoPlayStore,
  BiLogoApple,
} from "react-icons/bi";
import { SiHuawei } from "react-icons/si";

import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";

export default function LoginPage({ searchParams }: { searchParams: object }) {
  const t_global = useTranslations("global");
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setTheme("light");
  }, [setTheme]);

  console.log("theme", theme);

  const themeColor =
    (theme?.includes("-") && theme?.split("-")[1]) || theme || "light";

  console.log("themeColor", themeColor);

  return (
    <Card className="flex items-center py-8">
      <CardHeader className="flex items-center justify-between w-[450px]">
        <ThemeSwitcher />
        <LocaleSwitcher />
      </CardHeader>
      <Card className="bg-white-100 p-6 rounded-md">
        <CardHeader className="flex items-center justify-center my-6">
          <Logo />
        </CardHeader>
        <CardBody>
          <Tabs
            aria-label="LoginType"
            color="primary"
            fullWidth
            size="md"
            defaultSelectedKey="citizen"
          >
            <Tab
              key="citizen"
              className={`citizen-${themeColor}`}
              title={
                <div className="flex items-center space-x-2">
                  <BiUserCheck />
                  <span>{t_global("citizen")}</span>
                </div>
              }
            >
              <Card>
                <CardBody>
                  <LoginForm searchParams={searchParams} isCorpLogin={false} />
                </CardBody>
              </Card>
            </Tab>
            <Tab
              key="corp"
              className={`corp-${themeColor}`}
              title={
                <div className="flex items-center space-x-2">
                  <BiHomeSmile />
                  <span>{t_global("corp")}</span>
                </div>
              }
            >
              <Card>
                <CardBody>
                  <LoginForm searchParams={searchParams} isCorpLogin={true} />
                </CardBody>
              </Card>
            </Tab>
          </Tabs>
        </CardBody>
        <CardFooter>
          <Button
            href="tel: 75771199"
            as={Link}
            isIconOnly
            variant="light"
            aria-label={t_global("contact-phone")}
            startContent={<BiPhoneCall size={30} />}
          ></Button>
          <span className="ml-4 flex-1">
            <div>75771199</div>
            <span className="text-sm">{t_global("contact-phone")}</span>
          </span>
          <Button
            href="https://play.google.com/store/apps/details?id=com.bogdbank.ebank.v2"
            target="_blank"
            as={Link}
            isIconOnly
            radius="full"
            variant="light"
            aria-label="Playstore"
            className="ml-2"
          >
            <BiLogoPlayStore size={30}></BiLogoPlayStore>
          </Button>
          <Button
            href="https://apps.apple.com/us/app/bogd-mobile/id1475442374"
            target="_blank"
            as={Link}
            isIconOnly
            radius="full"
            variant="light"
            aria-label="Apple store"
            className="ml-2"
          >
            <BiLogoApple size={30}></BiLogoApple>
          </Button>
          <Button
            href="https://appgallery.huawei.com/#/app/C104072097"
            target="_blank"
            as={Link}
            isIconOnly
            radius="full"
            variant="light"
            aria-label="Huawei"
            className="ml-2"
          >
            <SiHuawei size={30}></SiHuawei>
          </Button>
        </CardFooter>
      </Card>
      <CardFooter className="flex items-center justify-center my-2 text-xs text-center">
        {t_global("copyright").toUpperCase()} <br /> {t_global("version")}{" "}
        {`${version}.${process.env.NEXT_PUBLIC_BUILD_NUMBER}`}
      </CardFooter>
    </Card>
  );
}
