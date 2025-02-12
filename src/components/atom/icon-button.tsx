import { Button, ButtonProps, cn, forwardRef } from "@heroui/react";

const IconButton = forwardRef(({ children, className, ...props }: ButtonProps, ref) => {
  return (
    <Button
      ref={ref}
      isIconOnly
      variant="bordered"
      className={cn(`rounded-sm w-xl h-xl p-sm
        border-1 min-w-lg
        hover:bg-primary hover:text-primary-foreground hover:border-0`, className)}
      {...props}
    >
      {children}
    </Button>
  );
});

export default IconButton;