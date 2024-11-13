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
          icon: "transaction"
        }
      : undefined,
    isCorporate && roles?.indexOf(ROLES.VERIFY_TRANSFER) > -1
      ? {
          name: "verify-transfer",
          href: "/verify/transfer",
          icon: "verify"
        }
      : undefined,
    isCorporate && roles?.indexOf(ROLES.VERIFY_TRANSFER) > -1
      ? {
          name: "pending-transfers",
          href: "/verify/transfer/pending",
          icon: "pending"
        }
      : undefined,
    isCorporate && roles?.indexOf(ROLES.READ) > -1
      ? {
          name: "transfer-history",
          href: "/verify/transfer/read",
          icon: "history"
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
