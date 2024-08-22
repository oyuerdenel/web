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
    !isCorporate ||
    roles.indexOf(ROLES.TRANSFER) > -1 ||
    roles.indexOf(ROLES.VERIFY_TRANSFER) > -1
      ? {
          name: t("transaction"),
          link:
            !isCorporate || roles.indexOf(ROLES.TRANSFER) > -1
              ? "/transfer"
              : "/transfer/verify",
          icon: "transaction",
        }
      : undefined,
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
