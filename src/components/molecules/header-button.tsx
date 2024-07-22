import { Button, ButtonProps } from "@nextui-org/react";
import React from "react";
const HeaderButton = React.forwardRef(
  (
    {
      variant = "ghost",
      size = "sm",
      radius = "full",
      isIconOnly = true,
      color = "default",
      className = "border-1",
      ...props
    }: ButtonProps,
    ref: any | undefined
  ) => {
    return (
      <Button
        ref={ref}
        variant={variant}
        size={size}
        radius={radius}
        isIconOnly={isIconOnly}
        color={color}
        className={className}
        {...props}
      />
    );
  }
);
HeaderButton.displayName = "HeaderButton";
export default HeaderButton;
