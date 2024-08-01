import { SidebarObject } from "@/types";
import { ROLES } from "@/global";

export default function Links(
  isCorporate: boolean,
  roles: string[],
  t: (key: string) => string
) {
  var links = [
    {
      name: t("accounts"),
      link: "/accounts",
      icon: "home.svg",
    },
    !isCorporate ||
    roles.indexOf(ROLES.TRANSFER) > -1 ||
    roles.indexOf(ROLES.VERIFY_TRANSFER) > -1
      ? {
          name: t("transaction"),
          link:
            !isCorporate || roles.indexOf(ROLES.TRANSFER) > -1
              ? "/transfer"
              : "/transfer/verify",
          icon: "transaction.svg",
        }
      : undefined,
    {
      name: "Test",
      link: "/test",
      icon: "transaction.svg",
    },
    {
      name: "Bpay",
      link: "/bpay",
      icon: "transaction.svg",
    },
  ] as SidebarObject[];
  links = links.filter((link) => !!link);

  return links;
}
