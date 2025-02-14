import PageTitle from "@/components/atom/page-title";
import BranchLocations from "@/components/organism/locations";
import { useTranslations } from "next-intl";

export default function Page() {
  const t = useTranslations("global");
  return( 
    <div className="-m-sm sm:-m-md bg-content2">  
      <div className="pt-md px-md justify-center">
        <PageTitle>{t("branches")}</PageTitle>
      </div>
      <BranchLocations/>
    </div>
  )
}
