import { Button, ButtonProps } from "@nextui-org/react";

export default function HeaderButton({
  variant = "ghost",
  size = "sm",
  radius = "full",
  isIconOnly = true,
  color = "default",
  className="border-1",
  ...props
}: ButtonProps) {
  return (
    <Button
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
