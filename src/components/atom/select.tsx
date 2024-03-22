"use client";
import { Select as NextSelect, SelectProps } from "@nextui-org/react";

export default function Select(props: SelectProps): typeof NextSelect {
  return <NextSelect {...props} />;
}
