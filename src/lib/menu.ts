import { ROLES } from "@/global";

export type MenuLink = {
  name: string;
  link?: string | undefined | null;
  icon: string;
};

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
      ...(!isCorporate || roles.includes(ROLES.TRANSFER)
        ? [
            {
              name: t("transaction"),
              link: "/transfer",
              icon: "transfer",
            },
          ]
        : []),
      ...(isCorporate &&
      (roles.includes(ROLES.VERIFY_TRANSFER) || roles.includes(ROLES.TRANSFER))
        ? [
            {
              name: t("verify-transfer"),
              link: "/verify/transfer",
              icon: "pencil",
              hasNumber: true,
            },
          ]
        : []),
      {
        name: t("statement"),
        link: "/statement",
        icon: "statement",
      },
      {
        name: t("transaction_template"),
        link: "/account-book",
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
        link: "/paymentRequest",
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
  return links as MenuLink[][];
}
