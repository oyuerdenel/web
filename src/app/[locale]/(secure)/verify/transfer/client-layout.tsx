"use client";
import { createContext, ReactNode, useState } from "react";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import TransfersTab from "@/components/page/transfer/transfers-tab";
import corpTransVerifyMenuLinks from "@/lib/corp-trans-verify-menu-links";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

export const LayoutContext = createContext({
  title: "",
  setTitle: (title: string) => {},
  header: null as ReactNode,
  setHeader: (val?: ReactNode) => {},
});

export default function ClientLayout({
  children,
  isCorporate = false,
}: {
  children: ReactNode;
  isCorporate: boolean;
}) {
  const t = useTranslations("transfer");
  const [title, setTitle] = useState(t("verify-transfer"));
  const [header, setHeader] = useState(null as ReactNode);
  const { data: session } = useSession();

  return (
    <LayoutContext.Provider value={{ title, setTitle, header, setHeader }}>
      <h1 className="font-bold mb-md">{title}</h1>
      <div className="flex flex-row justify-between">
        <TransfersTab
          links={corpTransVerifyMenuLinks({
            session,
            isCorporate: isCorporate,
          })}
        />
        {header}
      </div>
      {children}
    </LayoutContext.Provider>
  );
}

//GET_TRANSACTIONS_LIST
