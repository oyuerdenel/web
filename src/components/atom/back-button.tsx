"use client";

import { Button, ButtonProps, Link, LinkProps } from "@heroui/react";
import { useRouter } from "next/navigation";
import { LuChevronLeft } from "react-icons/lu";

export default function BackButton({ children, ...props }: ButtonProps) {
  const router = useRouter();

  return (
    <Button as={Link} onPress={() => router.back()} href="#" {...props}>
      <LuChevronLeft />
      {children}
    </Button>
  );
}
