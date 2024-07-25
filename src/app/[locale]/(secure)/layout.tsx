import { getTranslations } from "next-intl/server";
import { getServerSession } from "next-auth";
import { isCorporate } from "@/lib/utils/server";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/auth.config";

import { SidebarObject } from "@/types";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import Drawer from "@/components/molecules/drawer";
import Nav from "@/components/organism/nav";
import ResizableLayout from "@/components/organism/resizable-layout";
import { ROLES } from "@/global";
import Links from "@/lib/menu";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations("global");
  const session = await getServerSession(authOptions);

  const NavWithTranslations = WithTranslationsProvider(Nav, [
    "global",
    "security",
  ]);

  const ResizableLayoutWithTranslations = WithTranslationsProvider(
    ResizableLayout,
    ["global", "security"]
  );

  if (!session) redirect("/");

  const links = Links(isCorporate(session), session.roles, t);

  const NAV_BAR_HEIGHT = 80;
  return (
    <div className="h-full">
      <NavWithTranslations
        navBarHeight={NAV_BAR_HEIGHT}
        user={session.user}
        isCorporate={isCorporate(session)}
        roles={session.roles}
      />
      <Drawer
        heightOffset={`${NAV_BAR_HEIGHT}px`}
        styles={{ mainContent: "bg-default-200" }}
      >
        <ResizableLayoutWithTranslations
          links={links}
          companyName={session.user.companyName}
          navBarHeight={NAV_BAR_HEIGHT}
        >
          {children}
        </ResizableLayoutWithTranslations>
      </Drawer>
    </div>
  );
}
