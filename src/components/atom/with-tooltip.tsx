"use client";
import { Tooltip } from "@nextui-org/react";
import { ReactNode } from "react";
const withTooltip = (Component: any) => {
  const WithSensitivityHOC: (props: any) => JSX.Element = ({
    showArrow = false,
    content,
    ...props
  }: {
    children: ReactNode;
    showArrow?: boolean;
    content?: string;
  }) => (
    <Tooltip showArrow={showArrow} content={content}>
      <Component {...props} />
    </Tooltip>
  );
  return WithSensitivityHOC;
};

export default withTooltip;
