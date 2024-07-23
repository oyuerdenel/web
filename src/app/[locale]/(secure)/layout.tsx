
import { getTranslations } from "next-intl/server";
import { getServerSession } from "next-auth";
import { isCorporate } from "@/lib/utils/server";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/auth.config";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { SidebarObject } from "@/types";
import SidebarMenu from "@/components/molecules/sidemenu/sidemenu";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import Drawer from "@/components/molecules/drawer";
import Nav from "@/components/organism/nav";
import { useTheme } from "next-themes";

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

  const NavWithTranslations = WithTranslationsProvider(Nav, ["global", "security"]);

  const SidebarMenuWithTranslations = WithTranslationsProvider(SidebarMenu, [
    "global",
  ]);


  if (!session) redirect("/");

  var links = [
    {
      name: t("accounts"),
      link: "/accounts",
      icon: "home.svg",
    },
    !isCorporate(session) ||
    session.roles.indexOf(ROLE_TRANSFER) > -1 ||
    session.roles.indexOf(ROLE_VERIFY_TRANSFER) > -1 ||
    session.roles.indexOf(ROLE_VERIFY_TRANSFER) > -1
      ? {
          name: t("transaction"),
          link: "/transfer",
          icon: "transaction.svg",
        }
      : undefined,
    {
      name: "Test",
      link: "/test",
      icon: "transaction.svg",
    },
    {
      name: "Bpay",
      link: "/bpay",
      icon: "transaction.svg",
    },
  ] as SidebarObject[];
  links = links.filter((link) => !!link);

  const NAV_BAR_HEIGHT = 80;
  return (
    <div className="h-full">
      <NavWithTranslations navBarHeight={NAV_BAR_HEIGHT} user={session.user} />
      <Drawer
        heightOffset={`${NAV_BAR_HEIGHT}px`}
        styles={{ mainContent: "bg-default-200" }}
      >
        <ResizablePanelGroup
          direction="horizontal"
          className={`max-w-full bg-background rounded`}
          style={{
            width: "calc(100% - 1rem)",
            margin: "0.5rem",
            minHeight: `calc(100vh - ${NAV_BAR_HEIGHT + 10}px)`,
          }}
        >
          <ResizablePanel
            collapsible={true}
            collapsedSize={2.5}
            minSize={10}
            maxSize={12}
            defaultSize={10}
          >
            <SidebarMenuWithTranslations
              items={links}
              companyName={session.user.companyName}
              key={"sidebar-menu"}
            />
          </ResizablePanel>
          <ResizableHandle withHandle className="bg-default" />
          <ResizablePanel defaultSize={90}>
            <div className="min-h-full container items-center mx-8 my-4">
              {children}
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </Drawer>
    </div>
  );
}
