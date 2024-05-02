import { ThemeSwitcher, TokenTimer } from "@/components";
import LocaleSwitcher from "@/components/locale-switcher";
import {
  Navbar,
  NavbarContent,
  NavbarItem,
} from "@nextui-org/react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import SensitivityToggle from "@/components/molecules/sensitivity-toggle";
import { getServerSession } from "next-auth";
import { isCorporate } from "@/lib/utils/server";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/auth.config";
import NavProfile from "@/components/molecules/nav-profile";

//import iconHome from '@public/images/home.svg';
//import iconTransaction from '@public/images/transaction.svg';

const iconHome = require("@public/images/home.svg");
const iconTransaction = require("@public/images/transaction.svg");

import Logo from "@/components/atom/logo";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import SidebarItem from "./sidemenu";

const ROLE_TRANSFER = "TRANSFER";
const ROLE_VERIFY_TRANSFER = "VERIFY";
const ROLE_READ = "READ";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations("global");
  const session = await getServerSession(authOptions);

  if (!session) redirect("/");

  var links = [
    {
      name: t("accounts"),
      href: "/accounts",
      icon: iconHome,
    },
    !isCorporate(session) ||
    session.roles.indexOf(ROLE_TRANSFER) > -1 ||
    session.roles.indexOf(ROLE_VERIFY_TRANSFER) > -1 ||
    session.roles.indexOf(ROLE_VERIFY_TRANSFER) > -1
      ? {
          name: t("transfer"),
          href: "/transfer",
          icon: iconTransaction,
        }
      : undefined,
    {
      name: "Test",
      href: "/test",
      icon: iconTransaction,
    },
  ];
  links = links.filter((link) => !!link);
  return (
    <div className="h-full">
      <Navbar
        isBordered
        maxWidth={"full"}
        className="bg-default-100 mb-2 rounded leading-[80px]"
      >
        <NavbarContent justify="start">
          <NavbarItem>
            <Logo />
          </NavbarItem>
          {session.user.companyName && (
            <NavbarItem>
              <span>{session.user.companyName}</span>
            </NavbarItem>
          )}
          <NavbarItem>
            <SensitivityToggle />
          </NavbarItem>
        </NavbarContent>
        <NavbarContent justify="end">
          <NavbarItem>
            <TokenTimer />
          </NavbarItem>
          <NavbarItem>
            <NavProfile user={session.user} />
          </NavbarItem>
          <NavbarItem>
            <ThemeSwitcher />
          </NavbarItem>
          <NavbarItem>
            <LocaleSwitcher />
          </NavbarItem>
        </NavbarContent>
      </Navbar>
      <ResizablePanelGroup
        direction="horizontal"
        className="min-h-[800px] max-w-full rounded border"
        style={{
          width: "calc(100% - 1rem)",
          margin: "0 0.5rem ",
        }}
      >
        <ResizablePanel collapsible={true} collapsedSize={2.5} minSize={10} maxSize={10}>
          <div className="flex h-full p-3">
            <span className="font-semibold">
              {links.map((link) => (
                <SidebarItem link={link?.href || ""} name={link?.name || ""} icon={link?.icon || ""} />
              ))}
            </span>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle className="bg-default" />
        <ResizablePanel>
          <div className="min-h-full container mx-auto items-center p-1">
            {children}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
