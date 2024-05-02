"use client";

import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";

export default function SidebarItem(props: {
  link: string,
  name: string ,
  icon: any ,
}
) {
  const router = useRouter();
  const pathname = usePathname()

  return (
    <div key={props.link} className="text-color flex items-center justify-start mb-2">
      <Image priority src={props.icon} alt={""} width={25} height={25} />
      <button
        key={props.name}
        onClick={() => {
          router.push(props.link || "");
        }}
        className={`ml-[12px] text-sm/[12px] hover:text-base/[14px] ${props.link === pathname ? "text-bogdPrimary" : "primary"}`}
      >
        {props.name}
      </button>
    </div>
  );

  return (
    <button type="button" onClick={() => router.push(props.link)}>
      Click me
    </button>
  );
}
