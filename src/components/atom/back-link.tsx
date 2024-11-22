"use client";

import { Link, LinkProps } from "@nextui-org/react";
import { useRouter } from "next/navigation";
import { LuChevronLeft } from "react-icons/lu";

export default function BackLink({ children, ...props }: LinkProps) {
  const router = useRouter();

  return (
    <Link onClick={() => router.back()} href="#" {...props}>
      <LuChevronLeft />
      {children}
    </Link>
  );
}
