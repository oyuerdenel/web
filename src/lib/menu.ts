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
      icon: "home",
    },
    (!isCorporate || roles.includes(ROLES.TRANSFER)) && {
      name: t("transaction"),
      link: "/transfer",
      icon: "transaction",
    },
    isCorporate &&
      (roles.includes(ROLES.VERIFY_TRANSFER) ||
        roles.includes(ROLES.TRANSFER)) && {
        name: t("verify-transfer"),
        link: "/verify/transfer",
        icon: "transaction",
      },
    {
      name: "Test",
      link: "/test",
      icon: "transaction",
    },
    {
      name: "Bpay",
      link: "/bpay",
      icon: "transaction",
    },
  ] as SidebarObject[];
  links = links.filter((link) => !!link);

  return links;
}
