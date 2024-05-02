"use client";

import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { SidebarObject } from "@/types";

export default function SidebarItem({itemParams}: {itemParams: SidebarObject},) {
  const router = useRouter();
  const pathname = usePathname()

  return (
    <div key={itemParams.link} className="text-color flex items-center justify-start mb-2">
      <Image priority src={itemParams.icon ? itemParams.icon : ""} alt={""} width={25} height={25} />
      <button
        key={itemParams.name}
        onClick={() => {
          router.push(itemParams.link || "");
        }}
        className={`ml-[12px] text-sm/[12px] hover:text-base/[14px] ${itemParams.link === pathname ? "text-bogdPrimary" : "primary"}`}
      >
        {itemParams.name}
      </button>
    </div>
  );
}
