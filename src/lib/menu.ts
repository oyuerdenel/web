import { SidebarObject, SidebarWithSection } from "@/types";
import { ROLES } from "@/global";
import { link } from "fs";

export default function Links(
  isCorporate: boolean,
  roles: string[],
  t: (key: string) => string
) {

  var links = [
    [
      {
        name: t("accounts"),
        link: "/accounts",
        icon: "accounts",
      },
      ...((!isCorporate || roles.includes(ROLES.TRANSFER)) ? [{
        name: t("transaction"),
        link: "/transfer",
        icon: "transfer",
      }] : []),
      ...(isCorporate &&
        (roles.includes(ROLES.VERIFY_TRANSFER) ||
         roles.includes(ROLES.TRANSFER)) ? [{
        name: t("verify-transfer"),
        link: "/verify/transfer",
        icon: "pencil",
        hasNumber: true,
      }] : []), 
      {
        name: t("statement"),
        link: "/statement",
        icon: "statement",
      },
      {
        name: t("account-book"),
        link: "/accountBook",
        icon: "bookmark",
      },
    ],
    [
      {
        name: t("payment"),
        link: "/payment",
        icon: "payment",
      },
      {
        name: t("purchased-loan"),
        link: "/purchased-loan",
        icon: "purchased-loan",
      },
      {
        name: t("settings"),
        link: "/settings",
        icon: "settings",
      }
    ],
    [
      {
        name: t("exchange-rate"),
        link: "/exchange-rate",
        icon: "exchange-rate",
      },
      {
        name: t("calculator"),
        link: "/calculator",
        icon: "calculator",
      },
      {
        name: t("locations"),
        link: "/locations",
        icon: "locations",
      },
      {
        name: t("contact"),
        link: "/contact",
        icon: "contact",
      },
      {
        name: t("FAQ"),
        link: "/FAQ",
        icon: "FAQ",
      },
    ]
  ];
  return links;
}
