import { ROLES } from "@/global";
import { Session } from "next-auth";

export default function corpTransVerifyMenuLinks({
  session,
  isCorporate = false,
}: {
  session?: Session | null;
  isCorporate: boolean;
}) {
  if (!session) {
    return [];
  }
  const { roles } = session;

  var links: ({ name: string; href: string; icon?: string } | undefined)[] = [
    isCorporate && roles?.indexOf(ROLES.TRANSFER) > -1
      ? {
          name: "send-transfer",
          href: "/verify/transfer/send",
        }
      : undefined,
    isCorporate && roles?.indexOf(ROLES.VERIFY_TRANSFER) > -1
      ? {
          name: "verify-transfer",
          href: "/verify/transfer",
        }
      : undefined,
    isCorporate && roles?.indexOf(ROLES.VERIFY_TRANSFER) > -1
      ? {
          name: "pending-transfers",
          href: "/verify/transfer/pending",
        }
      : undefined,
    isCorporate && roles?.indexOf(ROLES.READ) > -1
      ? {
          name: "transfer-history",
          href: "/verify/transfer/read",
        }
      : undefined,
  ];

  const actualLinks: {
    name: string;
    href: string;
    icon?: string;
  }[] = links.filter((link) => !!link) as {
    name: string;
    href: string;
    icon?: string;
  }[];

  return actualLinks;
}
