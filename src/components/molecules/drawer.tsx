"use client";

import { ReactNode, useState } from "react";
import _styles from "./drawer.module.css";
import ExchangesRates from "../organism/exrates";
import { TbChevronLeft, TbLocation, TbCalculator } from "react-icons/tb";
import {
  Accordion,
  AccordionItem,
  Button,
  ButtonProps,
} from "@nextui-org/react";
import { useTranslations } from "next-intl";
import BranchLocations from "../organism/locations";
import { type Selection } from "@nextui-org/react";
import Calc from "../organism/calc";

export default function Drawer({
  children,
  styles = { mainContent: "" },
  heightOffset = "",
}: {
  children: ReactNode;
  heightOffset?: string;
  styles?: {
    mainContent?: string;
  };
}) {
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations("global");
  const [selectedKeys, setSelectedKeys] = useState(new Set(["exrates"]));

  const handleSelectionChange = (key: Selection) => {
    setSelectedKeys(key as Set<string>);
  };
  // const handleSelectionChange = (selectedAccounts: Selection) => {
  //   if (accounts && !!selectedAccounts && selectedAccounts instanceof Set) {
  //     onSelectionChange(
  //       accounts.filter(
  //         (acct) =>
  //           (
  //             Array.from(
  //               (selectedAccounts as Set<React.Key>).values()
  //             ) as string[]
  //           ).indexOf(acct.account_no) > -1
  //       )
  //     );
  //   }
  //   setSelected(selectedAccounts as Set<string>);
  // };

  const toggleDrawer = (toggleKey: string, force = false) => {
    if (toggleKey != "close") {
      var selection = new Set<string>();
      selection.add(toggleKey);
      setSelectedKeys(selection);
    }

    if (!isOpen || force) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div
      className={_styles.container}
      style={{
        minHeight: `calc(100vh - ${heightOffset})`
      }}
    >
      <div
        className={`${_styles.drawer} ${
          isOpen ? _styles.open : ""
        } drop-shadow-lg hidden sm:block`}
        style={{
          height: `calc(100vh - ${heightOffset})`,
        }}
      >
        <div className={`${_styles.openButtonContainer}`}>
          <DrawerButton
            onPress={toggleDrawer}
            toggleKey="exrates"
            selected={isOpen && selectedKeys.has("exrates")}
          >
            <span className="text-xl font-medium">₮</span>
          </DrawerButton>
          <DrawerButton
            onPress={toggleDrawer}
            toggleKey="locations"
            selected={isOpen && selectedKeys.has("locations")}
          >
            <TbLocation
              className={`${_styles.arrowIcon} ${isOpen ? _styles.open : ""}`}
            />
          </DrawerButton>
          <DrawerButton
            onPress={toggleDrawer}
            toggleKey="calc"
            selected={isOpen && selectedKeys.has("calc")}
          >
            <TbCalculator className={`${_styles.arrowIcon}`} />
          </DrawerButton>
          <DrawerButton onPress={toggleDrawer} toggleKey="close" force>
            <TbChevronLeft
              className={`${_styles.arrowIcon} ${isOpen ? _styles.open : ""}`}
            />
          </DrawerButton>
        </div>
        <div className="overflow-y-auto overflow-x-hidden w-full h-full">
          <Accordion
            selectedKeys={selectedKeys}
            onSelectionChange={handleSelectionChange}
            keepContentMounted
            className="m-0 p-2"
            itemClasses={{
              content: "m-0 p-2",
            }}
          >
            <AccordionItem
              key="exrates"
              aria-label={t("exrates.exchange-rates")}
              title={t("exrates.exchange-rates")}
            >
              <ExchangesRates />
            </AccordionItem>
            <AccordionItem
              key="locations"
              aria-label={t("branches")}
              title={t("branches")}
            >
              <BranchLocations />
            </AccordionItem>
            <AccordionItem
              key="calc"
              aria-label={t("loan-calc")}
              title={t("loan-calc")}
            >
              <Calc />
            </AccordionItem>
          </Accordion>
        </div>
      </div>
      <main className={`${_styles.mainContent} ${isOpen ? _styles.pushed : ""}`}>
        <div className={styles.mainContent}>{children}</div>
      </main>
    </div>
  );
}

const DrawerButton = ({
  toggleKey,
  children,
  force = false,
  onPress,
  selected = false,
  ...props
}: Omit<ButtonProps, "onPress"> & {
  toggleKey: string;
  children: ReactNode;
  onPress: (toggleKey: string, force: boolean) => void;
  force?: boolean;
  selected?: boolean;
}) => {
  const handleOnPress = () => {
    onPress(toggleKey, force);
  };
  return (
    <Button
      onPress={handleOnPress}
      isIconOnly
      size="sm"
      variant={selected ? "flat" : "light"}
      color={selected ? "primary" : undefined}
      {...props}
    >
      {children}
    </Button>
  );
};
