"use client";
import { useContext } from "react";
import { useSensitivity, SensitivityContext } from "../context/sensitivity";
import { clsx } from "clsx";
export default (WrappedComponent: any) => {
  const { isBlurred } = useSensitivity();
  return ({ className, ...props }: { className?: string }) => (
    <WrappedComponent
      className={clsx(className, { "blur": isBlurred })}
      {...props}
    />
  );
};
