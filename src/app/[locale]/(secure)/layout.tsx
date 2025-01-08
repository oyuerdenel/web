import { getTranslations } from "next-intl/server";
import { getServerSession } from "next-auth";
import { isCorporateSession } from "@/lib/utils/server";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/auth.config";

import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import Drawer from "@/components/molecules/drawer";
import Nav from "@/components/organism/nav";
import ResizableLayout from "@/components/organism/resizable-layout";
import Links from "@/lib/menu";

import { NAV_BAR_HEIGHT } from "@/global";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations("global");
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const NavWithTranslations = WithTranslationsProvider(Nav, [
    "global",
    "security",
  ]);

  const ResizableLayoutWithTranslations = WithTranslationsProvider(
    ResizableLayout,
    ["global", "security"]
  );

  const { version } = require("../../../../package.json");
  if (!session) redirect("/login");

  const links = Links(isCorporateSession(session), session.roles, t);

  return (
    <div className="h-full">
      <NavWithTranslations
        navBarHeight={NAV_BAR_HEIGHT}
        user={session.user}
        isCorporate={isCorporateSession(session)}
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
        <div className="text-tiny px-6 -mt-1 pb-2">
          {t("_copyright", {
            year: new Date().getFullYear(),
            version: `${version}.${process.env.NEXT_PUBLIC_BUILD_NUMBER}`,
          })}
        </div>
      </Drawer>
    </div>
  );
}
