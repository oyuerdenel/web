"use client";
import { ReactNode, useContext } from "react";
import { useSensitivity, SensitivityContext } from "../context/sensitivity";
import { clsx } from "clsx";
const WithSensitivity = (WrappedComponent: any) => {
  const { isBlurred } = useSensitivity();
  const WithSensitivityHOC = ({
    className,
    ...props
  }: {
    className?: string;
    children: ReactNode;
  }) => (
    <WrappedComponent
      className={clsx(className, { blur: isBlurred })}
      {...props}
    />
  );
  return WithSensitivityHOC;
};

export default WithSensitivity;
