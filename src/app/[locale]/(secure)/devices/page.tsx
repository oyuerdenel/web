import { fetchDevices, removeDevices } from "@/actions/device";

import { redirect } from 'next/navigation'
import { RemoveButton } from "@/components/atom";
import { DeviceRow } from "@/components/page/devices/row";
import { Device } from "@/lib/data/types";
import { AuthError, processResponse } from "@/utils";
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import Devices from './devices';

export default async function DevicesPage() {
  const t = await getTranslations('devices');

  // var devices: Device[] = [];
  // try {
  //   devices = processResponse(await fetchDevices());
  //   console.log(devices);
  // } catch (e) {
  //   console.log('e', (e as Error).message);
  //   if (e instanceof AuthError) {
  //     redirect(`/?callbackUrl=/devices`);
  //   }
  // }

  return (
    <main className="container ">
      <h3>{t('my-devices')}</h3>
      <Suspense>
        <Devices removeLabel={t('remove')} />
      </Suspense>
    </main>
  );
}