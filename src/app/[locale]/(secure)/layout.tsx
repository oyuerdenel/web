import { ThemeSwitcher, TokenTimer } from "@/components";
import LocaleSwitcher from "@/components/locale-switcher";
import {
  Card,
  CardHeader,
  Navbar,
  NavbarBrand,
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
import Logo from "@/components/atom/logo";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { TbArrowsDiff } from "react-icons/tb";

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
      icon: "\\e903",
    },
    !isCorporate(session) ||
    session.roles.indexOf(ROLE_TRANSFER) > -1 ||
    session.roles.indexOf(ROLE_VERIFY_TRANSFER) > -1 ||
    session.roles.indexOf(ROLE_VERIFY_TRANSFER) > -1
      ? {
          name: t("transfer"),
          href: "/transfer",
          icon: "\\e911",
        }
      : undefined,
    {
      name: "Test",
      href: "/test",
      icon: "\\e9A5",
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
        <NavbarContent justify="start" className="">
          <NavbarItem className="flex items-center justify-center">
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
        <ResizablePanel collapsible={true} collapsedSize={15} minSize={10}>
          <div className="flex h-full p-2">
            <span className="font-semibold ">
              {links.map((link) => (
                <div key={link?.href} className="text-color p-2">
                  <div
                    className={`font-bogdIcon text-[20px] font-normal before:content-['${link?.icon}'] float-left text-foreground-400`}
                  ></div>
                  <Link key={link?.name} href={link?.href || ""}>
                    {link?.name}
                  </Link>
                </div>
              ))}
            </span>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle className="bg-default" />
        <ResizablePanel
          maxSize={95}
          minSize={90}
          defaultChecked={true}
          defaultSize={85}
        >
          <div className="min-h-full container mx-auto items-center p-1">
            {children}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
