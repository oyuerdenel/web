"use client";
import { ReactNode } from "react";
import { useSensitivity } from "../context/sensitivity";
import { clsx } from "clsx";

const WithSensitivity = (WrappedComponent: any) => {
  const { isBlurred } = useSensitivity();
  const WithSensitivityHOC: ((props: any) => JSX.Element) = ({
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
