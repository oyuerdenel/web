'use client';
import { ButtonProps } from "@heroui/react";
import { CiCircleRemove } from "react-icons/ci";
import Button from "@/components/atom/button";

export default function RemoveButton({ children, ...restProps }: ButtonProps) {
  return (<Button {...restProps} size="sm" color="danger" startContent={<CiCircleRemove size="1.5em" />}>{children}</Button>)
}