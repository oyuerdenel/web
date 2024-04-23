import { ThemeSwitcher, TokenTimer } from "@/components";
import LocaleSwitcher from "@/components/locale-switcher";
import { Navbar, NavbarBrand, NavbarContent, NavbarItem } from "@nextui-org/react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import SensitivityToggle from "@/components/molecules/sensitivity-toggle";
import { getServerSession } from "next-auth";
import { isCorporate } from "@/lib/utils/server";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/auth.config";
import NavProfile from "@/components/molecules/nav-profile";
import Logo from "@/components/atom/logo";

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
    },
    !isCorporate(session) ||
    session.roles.indexOf(ROLE_TRANSFER) > -1 ||
    session.roles.indexOf(ROLE_VERIFY_TRANSFER) > -1 ||
    session.roles.indexOf(ROLE_VERIFY_TRANSFER) > -1
      ? {
          name: t("transfer"),
          href: "/transfer",
        }
      : undefined,
    {
      name: "Test",
      href: "/test",
    },
  ];
  links = links.filter((link) => !!link);
  return (
    <div className="h-full">
      <Navbar className="bg-default-100" maxWidth={'2xl'}>
        <NavbarContent justify="end">
          <NavbarItem>
            <ThemeSwitcher />
          </NavbarItem>
          <NavbarItem>
            <LocaleSwitcher />
          </NavbarItem>
        </NavbarContent>
      </Navbar>
      <Navbar disableAnimation isBordered maxWidth={'2xl'}>
        <NavbarContent justify="start" >
          <NavbarBrand>
            <Logo />
          </NavbarBrand>
        </NavbarContent>
        <NavbarContent justify="end">  
          <NavbarItem>
            <TokenTimer />
          </NavbarItem>
          <NavbarItem>
            <SensitivityToggle />
          </NavbarItem>
          <NavbarItem>
            <NavProfile user={session.user} />
          </NavbarItem>
        </NavbarContent>
      </Navbar>
      <Navbar className="bg-background-100" maxWidth={'2xl'}>
        <NavbarContent justify="start">
          {links.map((link) => (
            <NavbarItem key={link?.href} className="text-color">
              <Link key={link?.name} href={link?.href || ""}>
                {link?.name}
              </Link>
            </NavbarItem>
          ))}
        </NavbarContent>
      </Navbar>
      <div className="min-h-full container mx-auto">{children}</div>
    </div>
  );
}
