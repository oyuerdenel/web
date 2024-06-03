"use client";

import { ReactNode, useState } from "react";
import styles from "./drawer.module.css";
import ExchangesRates from "../organism/exrates";
import { TbChevronLeft } from "react-icons/tb";

export default function Drawer({
  children,
  heightOffset = "",
}: {
  children: ReactNode;
  heightOffset?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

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
        className={`${styles.drawer} ${isOpen ? styles.open : ""}`}
        style={{
          height: `calc(100vh - ${heightOffset})`,
        }}
      >
        <button onClick={toggleDrawer} className={styles.openButton}>
          <div className={styles.handlerIcon}>
            <TbChevronLeft className={`${styles.arrowIcon} ${isOpen ? styles.open : ""}`}/>
          </div>
        </button>
        <ExchangesRates />
      </div>
      <main className={`${styles.mainContent} ${isOpen ? styles.pushed : ""}`}>
        <div>{children}</div>
      </main>
    </div>
  );
}
