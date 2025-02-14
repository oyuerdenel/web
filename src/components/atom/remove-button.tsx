'use client';
import { ButtonProps, Button } from "@heroui/react";
import { CiCircleRemove } from "react-icons/ci";

export default function RemoveButton({ children, ...restProps }: ButtonProps) {
  return (
    <Button variant="light" color="danger" isIconOnly {...restProps}>
      <CiCircleRemove size="1.5em" />
    </Button>)
}