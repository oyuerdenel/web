import { ReactNode, useState } from "react";
import { LazyMotion, domAnimation, m } from "framer-motion";
import clsx from "clsx";
import { any } from "zod";

export type OnOpenChanged = (newState: boolean) => void

export default function CollapsibleTriggered({
  trigger,
  children,
  className,
  containerClassName,
}: {
  trigger: (onOpenChanged: OnOpenChanged) => ReactNode;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const handleOnOpenChanged = (isOpen: boolean) => {
    setIsOpen(isOpen);
  };
  return (
    <div
      className={
        className ??
        `border-1 border-content3 p-4 rounded-lg flex flex-col${
          isOpen ? " gap-xs" : ""
        }`
      }
    >
      {trigger(handleOnOpenChanged)}
      <LazyMotion features={domAnimation}>
        <m.div
          initial={{ height: 0, opacity: 1 }}
          exit={{ height: 0, opacity: 1 }}
          animate={{
            transition: { type: "tween" },
            height: isOpen ? "auto" : 0,
            opacity: isOpen ? 1 : 0,
            // position: isOpen ? undefined : "absolute",
          }}
          className={clsx(`overflow-hidden`, containerClassName)}
        >
          {children}
        </m.div>
      </LazyMotion>
    </div>
  );
}
