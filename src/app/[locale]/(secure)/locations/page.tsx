import PageTitle from "@/components/atom/page-title";
import BranchLocations from "@/components/organism/locations";
import { useTranslations } from "next-intl";
import LocationSkeleton from "./location-skeleton";
import { Suspense } from "react";

export default function Page() {
  const t = useTranslations("global");
  return( 
    <div> 
      <PageTitle>{t("branches")}</PageTitle>
      <Suspense fallback={<LocationSkeleton />}>
        <BranchLocations/>
      </Suspense>
    </div>
  )
}
