[1mdiff --git a/src/app/[locale]/(secure)/layout.tsx b/src/app/[locale]/(secure)/layout.tsx[m
[1mindex aa864e7..22b5a1d 100644[m
[1m--- a/src/app/[locale]/(secure)/layout.tsx[m
[1m+++ b/src/app/[locale]/(secure)/layout.tsx[m
[36m@@ -18,6 +18,8 @@[m [mimport {[m
 import { SidebarObject } from "@/types";[m
 import SidebarMenu from "@/components/molecules/sidemenu/sidemenu";[m
 import WithTranslationsProvider from "@/components/atom/with-translations-provider";[m
[32m+[m[32mimport ToolSidebar from "@/components/molecules/tool-sidebar";[m
[32m+[m[32mimport Drawer from "@/components/molecules/drawer";[m
 [m
 const ROLE_TRANSFER = "TRANSFER";[m
 const ROLE_VERIFY_TRANSFER = "VERIFY";[m
[36m@@ -59,13 +61,13 @@[m [mexport default async function Layout({[m
   ] as SidebarObject[];[m
   links = links.filter((link) => !!link);[m
 [m
[31m-  const NAV_BAR_HEIGHT = "81px";[m
[32m+[m[32m  const NAV_BAR_HEIGHT = 80;[m
   return ([m
     <div className="h-full">[m
       <Navbar[m
         isBordered[m
         maxWidth={"full"}[m
[31m-        className={`bg-default-100 rounded leading-[80px]`}[m
[32m+[m[32m        className={`bg-default-100 rounded leading-[${NAV_BAR_HEIGHT}px]`}[m
       >[m
         <NavbarContent justify="start">[m
           <NavbarItem>[m
[36m@@ -87,13 +89,14 @@[m [mexport default async function Layout({[m
           </NavbarItem>[m
         </NavbarContent>[m
       </Navbar>[m
[32m+[m[32m      <Drawer heightOffset={`${NAV_BAR_HEIGHT-15}px`}>[m
       <ResizablePanelGroup[m
         direction="horizontal"[m
         className={`max-w-full rounded border`}[m
         style={{[m
           width: "calc(100% - 1rem)",[m
           margin: "0.5rem",[m
[31m-          minHeight: `calc(100vh - ${NAV_BAR_HEIGHT})`[m
[32m+[m[32m          minHeight: `calc(100vh - ${NAV_BAR_HEIGHT+1}px)`[m
         }}[m
       >[m
         <ResizablePanel[m
[36m@@ -116,6 +119,7 @@[m [mexport default async function Layout({[m
           </div>[m
         </ResizablePanel>[m
       </ResizablePanelGroup>[m
[32m+[m[32m      </Drawer>[m
     </div>[m
   );[m
 }[m
[1mdiff --git a/src/app/[locale]/layout.tsx b/src/app/[locale]/layout.tsx[m
[1mindex 4b009b0..73f5dd1 100644[m
[1m--- a/src/app/[locale]/layout.tsx[m
[1m+++ b/src/app/[locale]/layout.tsx[m
[36m@@ -1,48 +1,46 @@[m
[31m-import type { Metadata } from 'next'[m
[32m+[m[32mimport type { Metadata } from "next";[m
 [m
 //import { Manrope, Roboto, Roboto_Serif } from 'next/font/google'[m
 [m
 import Providers from "@/app/providers";[m
[31m-import '../globals.css';[m
[31m-import { getTranslations } from 'next-intl/server';[m
[31m-import { Inter as FontSans } from "next/font/google"[m
[31m-import { cn } from "@/lib/tailwindUtils"[m
[31m-import WithTranslationsProvider from '@/components/atom/with-translations-provider';[m
[32m+[m[32mimport "../globals.css";[m
[32m+[m[32mimport { getTranslations } from "next-intl/server";[m
[32m+[m[32mimport { Inter as FontSans } from "next/font/google";[m
[32m+[m[32mimport { cn } from "@/lib/tailwindUtils";[m
[32m+[m[32mimport WithTranslationsProvider from "@/components/atom/with-translations-provider";[m
 [m
 const fontSans = FontSans({[m
   subsets: ["latin"],[m
   variable: "--font-sans",[m
[31m-})[m
[32m+[m[32m});[m
 export const metadata: Metadata = {[m
[31m-  title: 'Богд банк',[m
[31m-  description: 'Итгэл түгээнэ',[m
[31m-  keywords: "Богд банк, Bogd bank, bogd, богд, bank, банк, Bogd baiguulaga, байгуулагын банк, интернет банк, corporate, corp, итгэл түгээнэ, banking, loan, saving, currency, rate, calculator, зээл, хадгаламж, валют, ханш, тооцоолуур"[m
[31m-}[m
[32m+[m[32m  title: "Богд банк",[m
[32m+[m[32m  description: "Итгэл түгээнэ",[m
[32m+[m[32m  keywords:[m
[32m+[m[32m    "Богд банк, Bogd bank, bogd, богд, bank, банк, Bogd baiguulaga, байгуулагын банк, интернет банк, corporate, corp, итгэл түгээнэ, banking, loan, saving, currency, rate, calculator, зээл, хадгаламж, валют, ханш, тооцоолуур",[m
[32m+[m[32m};[m
 [m
 export default async function RootLayout({[m
   children,[m
[31m-  params: { locale }[m
[32m+[m[32m  params: { locale },[m
 }: {[m
   children: React.ReactNode;[m
   params: { locale: string };[m
 }) {[m
[31m-[m
[31m-  const t = await getTranslations('global');[m
[31m-  const ProvidersWithTranslations = WithTranslationsProvider(Providers, ["global", "security"]);[m
[32m+[m[32m  const t = await getTranslations("global");[m
[32m+[m[32m  const ProvidersWithTranslations = WithTranslationsProvider(Providers, [[m
[32m+[m[32m    "global",[m
[32m+[m[32m    "security",[m
[32m+[m[32m  ]);[m
 [m
   return ([m
[31m-    <html lang={locale} suppressHydrationWarning >[m
[31m-      {/* <body className={manrope.className}> */}[m
[32m+[m[32m    <html lang={locale} suppressHydrationWarning>[m
       <body[m
[31m-        className={cn([m
[31m-          "bg-background font-sans antialiased",[m
[31m-          fontSans.variable[m
[31m-        )}[m
[31m-        >[m
[31m-        <ProvidersWithTranslations>[m
[31m-          {children}[m
[32m+[m[32m        className={cn("bg-background font-sans antialiased", fontSans.variable)}[m
[32m+[m[32m      >[m
[32m+[m[32m        <ProvidersWithTranslations>{children}[m
         </ProvidersWithTranslations>[m
       </body>[m
[31m-    </html >[m
[31m-  )[m
[32m+[m[32m    </html>[m
[32m+[m[32m  );[m
 }[m
[1mdiff --git a/src/app/[locale]/page.tsx b/src/app/[locale]/page.tsx[m
[1mindex 5da41f7..fa24e1b 100644[m
[1m--- a/src/app/[locale]/page.tsx[m
[1m+++ b/src/app/[locale]/page.tsx[m
[36m@@ -1,6 +1,7 @@[m
 import React from "react";[m
 import LoginPage from "@/components/page/security/login-page";[m
 import withTranslationsProvider from "@/components/atom/with-translations-provider";[m
[32m+[m[32mimport Drawer from "@/components/molecules/drawer";[m
 [m
 export default function AccountsPage({[m
   searchParams,[m
[36m@@ -12,5 +13,9 @@[m [mexport default function AccountsPage({[m
     "security",[m
   ]);[m
 [m
[31m-  return <LoginPageClient searchParams={searchParams} />;[m
[32m+[m[32m  return ([m
[32m+[m[32m    <Drawer>[m
[32m+[m[32m      <LoginPageClient searchParams={searchParams} />[m
[32m+[m[32m    </Drawer>[m
[32m+[m[32m  );[m
 }[m
[1mdiff --git a/src/components/modal/rename.tsx b/src/components/modal/rename.tsx[m
[1mindex 93297c6..5fb7fa6 100644[m
[1m--- a/src/components/modal/rename.tsx[m
[1m+++ b/src/components/modal/rename.tsx[m
[36m@@ -50,7 +50,7 @@[m [mexport default function RenameModal({[m
   }, [response]);[m
 [m
   return ([m
[31m-    <Modal onClose={handleModalClose} {...props}>[m
[32m+[m[32m    <Modal onClose={handleModalClose} backdrop="blur" {...props}>[m
       <ModalContent>[m
         <ModalHeader className="flex flex-col ml-1">[m
           {t("change-account-display-name")}[m
[1mdiff --git a/src/components/organism/exrates.tsx b/src/components/organism/exrates.tsx[m
[1mindex ca11910..8fb468c 100644[m
[1m--- a/src/components/organism/exrates.tsx[m
[1m+++ b/src/components/organism/exrates.tsx[m
[36m@@ -1,44 +1,58 @@[m
[32m+[m[32m"use client";[m
[32m+[m
 import { ExchangeRate } from "@/lib/data/types";[m
 import { useTranslations } from "next-intl";[m
 import SidebarItem from "./sidebar-item";[m
[32m+[m[32mimport { processResponse } from "@/lib/utils/client";[m
[32m+[m[32mimport { fetchExchangeRates } from "@/actions/public";[m
[32m+[m[32mimport { useEffect, useState } from "react";[m
 [m
 export default function ExchangesRates({[m
   exrates,[m
 }: {[m
[31m-  exrates: Array<ExchangeRate>;[m
[32m+[m[32m  exrates?: Array<ExchangeRate>;[m
 }) {[m
[32m+[m[32m  const [rates, setRates] = useState([] as ExchangeRate[]);[m
[32m+[m
[32m+[m[32m  useEffect(() => {[m
[32m+[m[32m    if (!exrates) {[m
[32m+[m[32m      fetchExchangeRates().then((rsp) => {[m
[32m+[m[32m        setRates(processResponse(rsp));[m
[32m+[m[32m      });[m
[32m+[m[32m    } else {[m
[32m+[m[32m      setRates(exrates);[m
[32m+[m[32m    }[m
[32m+[m[32m  }, []);[m
   const t = useTranslations("global.exrates");[m
   return ([m
[31m-    <SidebarItem title={t("exchange-rates")}>[m
[31m-      <table className="border-separate border-spacing-1">[m
[31m-        <thead>[m
[31m-          <tr>[m
[31m-            <th rowSpan={2}>{t("currency")}</th>[m
[31m-            <th rowSpan={2}>{t("mongol-bank")}</th>[m
[31m-            <th colSpan={2}>{t("cash")}</th>[m
[31m-            <th colSpan={2}>{t("non-cash")}</th>[m
[31m-          </tr>[m
[31m-          <tr>[m
[31m-            <th>{t("buy")}</th>[m
[31m-            <th>{t("sell")}</th>[m
[31m-            <th>{t("buy")}</th>[m
[31m-            <th>{t("sell")}</th>[m
[32m+[m[32m    <table className="border-separate border-spacing-1">[m
[32m+[m[32m      <thead>[m
[32m+[m[32m        <tr>[m
[32m+[m[32m          <th rowSpan={2} className="text-sm">{t("currency")}</th>[m
[32m+[m[32m          <th rowSpan={2} className="text-sm">{t("mongol-bank")}</th>[m
[32m+[m[32m          <th colSpan={2} className="text-sm">{t("cash")}</th>[m
[32m+[m[32m          <th colSpan={2} className="text-sm">{t("non-cash")}</th>[m
[32m+[m[32m        </tr>[m
[32m+[m[32m        <tr>[m
[32m+[m[32m          <th className="text-sm">{t("buy")}</th>[m
[32m+[m[32m          <th className="text-sm">{t("sell")}</th>[m
[32m+[m[32m          <th className="text-sm">{t("buy")}</th>[m
[32m+[m[32m          <th className="text-sm">{t("sell")}</th>[m
[32m+[m[32m        </tr>[m
[32m+[m[32m      </thead>[m
[32m+[m[32m      <tbody>[m
[32m+[m[32m        {rates.map((rate) => ([m
[32m+[m[32m          <tr key={rate.curr_code}>[m
[32m+[m[32m            <td className="text-sm">{rate.curr_code}</td>[m
[32m+[m[32m            <NumTd>{rate.mongolbank}</NumTd>[m
[32m+[m[32m            <NumTd>{rate.cash_buy}</NumTd>[m
[32m+[m[32m            <NumTd>{rate.cash_sell}</NumTd>[m
[32m+[m[32m            <NumTd>{rate.trans_buy}</NumTd>[m
[32m+[m[32m            <NumTd>{rate.trans_sell}</NumTd>[m
           </tr>[m
[31m-        </thead>[m
[31m-        <tbody>[m
[31m-          {exrates.map((rate) => ([m
[31m-            <tr key={rate.curr_code}>[m
[31m-              <td>{rate.curr_code}</td>[m
[31m-              <NumTd>{rate.mongolbank}</NumTd>[m
[31m-              <NumTd>{rate.cash_buy}</NumTd>[m
[31m-              <NumTd>{rate.cash_sell}</NumTd>[m
[31m-              <NumTd>{rate.trans_buy}</NumTd>[m
[31m-              <NumTd>{rate.trans_sell}</NumTd>[m
[31m-            </tr>[m
[31m-          ))}[m
[31m-        </tbody>[m
[31m-      </table>[m
[31m-    </SidebarItem>[m
[32m+[m[32m        ))}[m
[32m+[m[32m      </tbody>[m
[32m+[m[32m    </table>[m
   );[m
 }[m
 [m
[36m@@ -53,5 +67,5 @@[m [mfunction NumTd({[m
   const formatter = new Intl.NumberFormat("en-US", {[m
     minimumFractionDigits: 2,[m
   });[m
[31m-  return <td className="text-right">{formatter.format(children)}₮</td>;[m
[32m+[m[32m  return <td className="text-right text-sm">{formatter.format(children)}₮</td>;[m
 }[m
