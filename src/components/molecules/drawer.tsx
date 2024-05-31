"use client";

import { ReactNode, useState } from "react";
import styles from "./drawer.module.css";
import ExchangesRates from "../organism/exrates";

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
    <div className={styles.container} style={{
      height: `calc(100vh - ${heightOffset})`
    }}>
      <div
        className={`${styles.drawer} ${isOpen ? styles.open : ""}`}
        style={{
          height: `calc(100vh - ${heightOffset})`,
        }}
      >
        <button onClick={toggleDrawer} className={styles.openButton}>
          <div className={styles.handlerIcon}>&#x2022;&#x2022;&#x2022;</div>
        </button>
        <ExchangesRates />
      </div>
      <main className={`${styles.mainContent} ${isOpen ? styles.pushed : ""}`}>
        <div>{children}</div>
      </main>
    </div>
  );
}
