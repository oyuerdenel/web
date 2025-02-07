import PageTitle from "@/components/atom/page-title";
import BranchLocations from "@/components/organism/locations";
import { useTranslations } from "next-intl";

export default function Page() {
  const t = useTranslations("global");
  return( 
    <>  
      <PageTitle>{t("branches")}</PageTitle>
      <BranchLocations/>
    </>
  )
}
