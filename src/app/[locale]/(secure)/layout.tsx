import { ThemeSwitcher, TokenTimer } from "@/components";
import LocaleSwitcher from "@/components/locale-switcher";
import { Navbar, NavbarContent, NavbarItem } from "@nextui-org/react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import SensitivityToggle from "@/components/molecules/sensitivity-toggle";
import { getServerSession } from "next-auth";
import { isCorporate } from "@/lib/utils/server";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/auth.config";
import NavProfile from "@/components/molecules/nav-profile";

const ROLE_TRANSFER = "TRANSFER";
const ROLE_VERIFY_TRANSFER = "VERIFY";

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
    !isCorporate(session) || session.roles.indexOf(ROLE_TRANSFER) > -1
      ? {
          name: t("transfer"),
          href: "/transfer",
        }
      : undefined,
    isCorporate(session) && session.roles.indexOf(ROLE_VERIFY_TRANSFER) > -1
      ? {
          name: t("verify-transfer"),
          href: "/transfer/verify",
        }
      : undefined,
      isCorporate(session) && session.roles.indexOf(ROLE_VERIFY_TRANSFER) > -1
        ? {
            name: t("pending-transfers"),
            href: "/transfer/pending",
          }
        : undefined,
    isCorporate(session) && session.roles.indexOf(ROLE_VERIFY_TRANSFER) > -1
      ? {
          name: t("transfer-history"),
          href: "/transfer/read",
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
      <Navbar>
        <NavbarContent justify="start">
          {links.map((link) => (
            <NavbarItem key={link?.href}>
              <Link key={link?.name} href={link?.href || ""}>
                {link?.name}
              </Link>
            </NavbarItem>
          ))}
        </NavbarContent>
        <NavbarContent justify="end">
          <NavbarItem>
            <ThemeSwitcher />
          </NavbarItem>
          <NavbarItem>
            <TokenTimer />
          </NavbarItem>
          <NavbarItem>
            <SensitivityToggle />
          </NavbarItem>
          <NavbarItem>
            <LocaleSwitcher />
          </NavbarItem>
          <NavbarItem>
            <NavProfile user={session.user} />
          </NavbarItem>
        </NavbarContent>
      </Navbar>
      <div className="min-h-full container mx-auto">{children}</div>
    </div>
  );
}
