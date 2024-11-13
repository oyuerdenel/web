import { SidebarObject, SidebarWithSection } from "@/types";
import { ROLES } from "@/global";
import { link } from "fs";

export default function Links(
  isCorporate: boolean,
  roles: string[],
  t: (key: string) => string
) {

  var links = [
    {
      action:"",
      objects:[
        {
          name: t("accounts"),
          link: "/accounts",
          icon: "accounts",
          hasNumber:false
        },
        (!isCorporate || roles.includes(ROLES.TRANSFER)) && {
          name: t("transaction"),
          link: "/transfer",
          icon: "transfer",
          hasNumber:false
        },
        isCorporate &&
          (roles.includes(ROLES.VERIFY_TRANSFER) ||
            roles.includes(ROLES.TRANSFER)) && {
            name: t("verify-transfer"),
            link: "/verify/transfer",
            icon: "pencil",
            hasNumber:true
        },    
        {
          name: t("statement"),
          link: "/statement",
          icon: "statement",
          hasNumber:false
        },
        {
          name: t("account-book"),
          link: "/accountBook",
          icon: "bookmark",
          hasNumber:false
        },
      ],
    },
    {
      action:"",
      objects:[
        {
          name: t("payment"),
          link: "/payment",
          icon: "payment",
          hasNumber:false
        },
        {
          name: t("purchased-loan"),
          link: "/purchased-loan",
          icon: "purchased-loan",
          hasNumber:false
        },
        {
          name: t("settings"),
          link: "/settings",
          icon: "settings",
          hasNumber:false
        }
      ]
    },
    {
      action:"",
      objects:[
        {
          name: t("exchange-rate"),
          link: "/exchange-rate",
          icon: "exchange-rate",
          hasNumber:false
        },
        {
          name: t("calculator"),
          link: "/calculator",
          icon: "calculator",
          hasNumber:false
        },
        {
          name: t("locations"),
          link: "/locations",
          icon: "locations",
          hasNumber:false
        },
        {
          name: t("contact"),
          link: "/contact",
          icon: "contact",
          hasNumber:false
        },
        {
          name: t("FAQ"),
          link: "/FAQ",
          icon: "FAQ",
          hasNumber:false
        },
      ]
    }
  ] as SidebarWithSection[];
  links= links.map((link)=>({
    ...link,
    objects: link.objects.filter((obj) => !!obj.link)
  }))
  return links;
}
