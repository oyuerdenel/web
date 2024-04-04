"use client";

import { Input as NextUIInput, InputProps } from "@nextui-org/react";
import { useTheme } from "next-themes";

export { type InputProps };

export default function Input({ children, ...props }: InputProps) {
  const { resolvedTheme } = useTheme();
  if(resolvedTheme?.includes("citizen")) {
    
  }

  return <NextUIInput {...props}>{children}</NextUIInput>;

  /*
  return (
    <Input
      className={className}
      radius={resolvedTheme?.includes('citizen') ? 'none' : 'sm'}
      {...props}
    >
      {children}
    </Input>
  )
  */
}
