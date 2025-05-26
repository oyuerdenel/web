"use client";

import { Link, LinkProps } from "@heroui/react";
import { useRouter } from "next/navigation";
import { LuChevronLeft } from "react-icons/lu";

export default function BackLink({ children, ...props }: LinkProps) {
  const router = useRouter();

  return (
    <Link onPress={() => router.back()} href="#" {...props}>
      {/* <LuChevronLeft /> */}
      {children}
    </Link>
  );
}
