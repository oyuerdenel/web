"use client";

import { ReactNode, useState } from "react";
import styles from "./drawer.module.css";
import ExchangesRates from "../organism/exrates";
import { TbChevronLeft, TbTable } from "react-icons/tb";
import { Accordion, AccordionItem } from "@nextui-org/react";
import { useTranslations } from "next-intl";
import BranchLocations from "../organism/locations";

export default function Drawer({
  children,
  heightOffset = "",
}: {
  children: ReactNode;
  heightOffset?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations("global");

  const toggleDrawer = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div
      className={styles.container}
      style={{
        height: `calc(100vh - ${heightOffset})`,
      }}
    >
      <div
        className={`${styles.drawer} ${
          isOpen ? styles.open : ""
        } drop-shadow-lg`}
        style={{
          height: `calc(100vh - ${heightOffset})`,
        }}
      >
        <button onClick={toggleDrawer} className={`${styles.openButton}`}>
          <div className={styles.handlerIcon}>
            <TbChevronLeft
              className={`${styles.arrowIcon} ${isOpen ? styles.open : ""}`}
            />
          </div>
        </button>
        <div className="overflow-y-auto w-full h-full">
          <Accordion defaultExpandedKeys={["exrates"]} keepContentMounted>
            <AccordionItem
              key="exrates"
              aria-label={t("exrates.exchange-rates")}
              title={t("exrates.exchange-rates")}
            >
              <ExchangesRates />
            </AccordionItem>
            <AccordionItem
              key="calc"
              aria-label={t("branches")}
              title={t("branches")}
            >
              <BranchLocations />
            </AccordionItem>
            <AccordionItem
              key="locations"
              aria-label={t("exrates.exchange-rates")}
              title={t("exrates.exchange-rates")}
            >
              <ExchangesRates />
            </AccordionItem>
          </Accordion>
        </div>
      </div>
      <main className={`${styles.mainContent} ${isOpen ? styles.pushed : ""}`}>
        <div>{children}</div>
      </main>
    </div>
  );
}
