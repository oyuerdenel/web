'use client';
import { Button, ButtonProps } from "@nextui-org/react";
import { CiCircleRemove } from "react-icons/ci";

export default function RemoveButton({ children, ...restProps }: ButtonProps) {
  return (<Button {...restProps} size="sm" color="danger" startContent={<CiCircleRemove size="1.5em" />}>{children}</Button>)
}