"use client";
import { useContext } from "react";
import { useSensitivity, SensitivityContext } from "../context/sensitivity";
import { clsx } from "clsx";
const WithSensitivity = (WrappedComponent: any) => {
  const { isBlurred } = useSensitivity();
  const WithSensitivityHOC = ({
    className,
    ...props
  }: {
    className?: string;
  }) => (
    <WrappedComponent
      className={clsx(className, { blur: isBlurred })}
      {...props}
    />
  );
  return WithSensitivityHOC;
};

export default WithSensitivity;
