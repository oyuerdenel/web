"use client";

import LoginForm from "@/components/page/security/login-form";
import { ThemeSwitcher } from "@/components";
import React from "react";
import { TbUserCheck, TbHomeCheck } from "react-icons/tb";

import Logo from "@/components/atom/logo";
import LocaleSwitcher from "@/components/locale-switcher";
import { Card, CardBody, CardHeader, Tab, Tabs } from "@nextui-org/react";
import { useTranslations } from "next-intl";

export default function LoginPage({ searchParams }) {
  const t_global = useTranslations("global");

  return (
    <Card className="flex items-center justify-center gap-4 py-8 md:h-auto">
      <div className="bg-default-100 p-6 rounded-md">
        <CardHeader className="justify-between">
            <ThemeSwitcher />
            <LocaleSwitcher />
        </CardHeader>
        <CardBody>
          <span className="flex items-center justify-center">
            <Logo/>
          </span>
          <Tabs aria-label="LoginType" color="primary" fullWidth size="md" className="mt-10">
            <Tab
              key="citizen"
              title={
                <div className="flex items-center space-x-2">
                  <TbUserCheck />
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
              title={
                <div className="flex items-center space-x-2">
                  <TbHomeCheck />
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
      </div>
    </Card>
  );
}
