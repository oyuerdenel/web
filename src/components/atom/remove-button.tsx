'use client';
import { ButtonProps } from "@heroui/react";
import { CiCircleRemove } from "react-icons/ci";
import IconButton from "./icon-button";

export default function RemoveButton({ children, ...restProps }: ButtonProps) {
  return (
    <IconButton className="hover:bg-danger hover:text-danger-foreground group" {...restProps}>
      <CiCircleRemove size="1.5em" className="text-danger group-hover:text-background" />
    </IconButton>)
}