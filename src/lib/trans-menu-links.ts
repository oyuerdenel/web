import { ROLES } from "@/global";
import { Session } from "next-auth";

export default function transMenuLinks({
  session,
  isCorporate = false
}: {
  session: Session;
  isCorporate: boolean;
}) {
  const { roles } = session;

  var links: ({ name: string; href: string; icon?: string } | undefined)[] = [
    !isCorporate || roles?.indexOf(ROLES.TRANSFER) > -1
      ? {
          name: "domestic",
          href: "/transfer",
          icon: "transaction",
        }
      : undefined,
    !isCorporate || roles?.indexOf(ROLES.TRANSFER) > -1
      ? {
          name: "international-fast",
          href: "/transfer/dbs",
          icon: "dbs",
        }
      : undefined,
    !isCorporate || roles?.indexOf(ROLES.TRANSFER) > -1
      ? {
          name: "international-swift",
          href: "/transfer/international",
          icon: "international"
        }
      : undefined,
    isCorporate && roles?.indexOf(ROLES.TRANSFER) > -1
      ? {
          name: "bulk-transfer",
          href: "/transfer/bulk",
          icon: "bulk"
        }
      : undefined,
    !isCorporate || roles?.indexOf(ROLES.TRANSFER) > -1
      ? {
          name: "ticket.ticket",
          href: "/transfer/ticket",
          icon: "ticket",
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
