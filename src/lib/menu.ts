import { ROLES } from "@/global";

export type MenuLink = {
  name: string;
  link?: string | undefined | null;
  icon: string;
  hasNumber?: boolean;
};

export default function Links(
  isCorporate: boolean,
  roles: string[],
  t: (key: string) => string
) {
  var links: MenuLink[][] = [
    [
      {
        name: t("accounts"),
        link: "/accounts",
        icon: "accounts",
      },
    ],
    [
      {
        name: t("payment"),
        link: "/payment",
        icon: "payment",
      },
      {
        name: t("emongolia-invoice"),
        link: "/invoice/emongolia",
        icon: "emongolia-invoice",
      },
      {
        name: t("purchased-loan"),
        icon: "purchased-loan",
      },
      {
        name: t("invoice"),
        link: "/moneyInvoice",
        icon: "invoice",
      },
      {
        name: t("settings"),
        link: "/settings",
        icon: "settings",
      },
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
      // {
      //   name: t("FAQ"),
      //   icon: "faq",
      // },
    ],
  ];

  if(!isCorporate || roles.includes(ROLES.TRANSFER)) {
    links[0].push({
      name: t("transaction"),
      link: "/transfer",
      icon: "transfer",
    });
  }

  if(isCorporate && (roles.includes(ROLES.VERIFY_TRANSFER) || roles.includes(ROLES.TRANSFER))) {
    if(roles.includes(ROLES.TRANSFER)) {
      links[0].push({
        name: t("verify-transfer"),
        link: "/verify/transfer/send",
        icon: "pencil",
      });
    } else {
      links[0].push({
        name: t("verify-transfer"),
        link: "/verify/transfer",
        icon: "pencil",
        hasNumber: true,
      });
    }
  }

  links[0].push({
        name: t("statement"),
        link: "/statement",
        icon: "statement",
      },
      {
        name: t("transaction_template"),
        link: "/account-book",
        icon: "bookmark",
      },
  );
  return links as MenuLink[][];
}
