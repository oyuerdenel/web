"use client";
import { ReactNode, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@nextui-org/react";

const variants = {
  open: {},
  closed: {
    width: 0,
    display: "none",
  },
};

export default function SideBarItem({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const [showSidebar, setShowSidebar] = useState(false);

  return (
    <div className="flex justify-end items-center">
      <motion.div
        layout
        animate={showSidebar ? "open" : "closed"}
        variants={variants}
        className={"right-0"}
      >
        {children}
      </motion.div>
      <Button onPress={() => setShowSidebar(!showSidebar)}>{title}</Button>
    </div>
  );
}
