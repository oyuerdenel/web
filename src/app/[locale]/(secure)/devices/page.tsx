import { redirect } from "next/navigation";
import { Device } from "@/lib/data/types";
import { AuthError, processResponse } from "@/lib/utils";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import Devices from "@/components/page/devices/devices";
import { fetchDevices } from "@/actions/device";
import PageTitle from "@/components/atom/page-title";

export default async function DevicesPage() {
  const t = await getTranslations("devices");

  var devices: Device[] = [];
  try {
    devices = processResponse(await fetchDevices());
  } catch (e) {
    // console.log("e", (e as Error).message);
    if (e instanceof AuthError) {
      redirect(`/login?callbackUrl=/devices`);
    } else {
      throw e;
    }
  }

  return (
    <main className="container ">
      <PageTitle>{t("my-devices")}</PageTitle>
      <Suspense>
        <Devices devices={devices} removeLabel={t("remove")} />
      </Suspense>
    </main>
  );
}
