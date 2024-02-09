'use client';

import { Button } from "@nextui-org/react";
import { CiCircleRemove } from "react-icons/ci";

export default function RemoveButton({ children, ...restProps }: { children?: React.ReactNode }) {
  return (<Button {...restProps} size="sm" color="danger" startContent={<CiCircleRemove size="1.5em" />}>{children}</Button>)
}