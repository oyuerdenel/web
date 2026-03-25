"use client";

import { ReactNode, useEffect, useState } from "react";
import _styles from "./drawer.module.css";
import ExchangesRates from "../organism/exrates";
import { TbChevronLeft, TbLocation, TbCalculator } from "react-icons/tb";
import { Accordion, AccordionItem, Button, ButtonProps } from "@heroui/react";
import { useTranslations } from "next-intl";
import BranchLocations from "../organism/locations";
import { type Selection } from "@heroui/react";
import IbanCalculator from "../organism/iban-calculator";
import { toast } from "sonner";
import BranchLocationMenu from "../organism/branch-menu";
import { Calc } from "./calculator";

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
  const [width, setWidth] = useState(undefined as number | undefined);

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

  useEffect(() => {
    setWidth(document.documentElement.clientWidth - (isOpen ? 400 : 0));
    const handleResize = () => {
      setWidth(document.documentElement.clientWidth - (isOpen ? 400 : 0));
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [isOpen]);

  return (
    <div
      className={_styles.container}
      style={{
        minHeight: `calc(100vh - ${heightOffset})`,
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
            toggleKey="iban"
            selected={isOpen && selectedKeys.has("iban")}
          >
            <span className={`uppercase text-[0.625rem]`}>iban</span>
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
              textValue={t("exrates.exchange-rates")}
            >
              <ExchangesRates sidebar={true} />
            </AccordionItem>
            <AccordionItem
              key="iban"
              aria-label={t("iban.calculator")}
              title={t("iban.calculator")}
              textValue={t("iban.calculator")}
            >
              <div className="flex flex-col gap-sm">
                <IbanCalculator
                  onUse={(iban) => {
                    try {
                      navigator?.clipboard?.writeText(iban);
                    } catch (e) {}
                    toast.info(`${iban} ${t("copied")}`);
                  }}
                />
              </div>
            </AccordionItem>
            <AccordionItem
              key="locations"
              aria-label={t("branches")}
              title={t("branches")}
              textValue={t("branches")}
            >
              <BranchLocationMenu />
            </AccordionItem>
            <AccordionItem
              key="calc"
              aria-label={t("calculator")}
              title={t("calculator")}
              textValue={t("calculator")}
            >
              <Calc sidebar />
            </AccordionItem>
          </Accordion>
        </div>
      </div>
      <main
        className={`${_styles.mainContent} ${isOpen ? _styles.pushed : ""}`}
        style={{ width: `${width}px` }}
      >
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
      {...props}
    >
      {children}
    </Button>
  );
};
