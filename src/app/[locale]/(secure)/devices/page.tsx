import { fetchDevices, removeDevices } from "@/actions/device";

import { redirect } from 'next/navigation'
import { RemoveButton } from "@/components/atom";
import { DeviceRow } from "@/components/page/devices/row";
import { Device } from "@/type";
import { AuthError, processResponse } from "@/utils";
import { getTranslations } from 'next-intl/server';

export default async function DevicesPage() {
  const t = await getTranslations('devices');

  var devices: Device[] = [];
  try {
    devices = processResponse(await fetchDevices());
    // console.log(devices);
  } catch (e) {
    console.log('e', (e as Error).message);
    if (e instanceof AuthError) {
      redirect(`/?callbackUrl=/devices`);
    }
  }

  return (
    <main className="container ">
      <h3>{t('my-devices')}</h3>
      <form action={removeDevices}>
        <table>
          <tbody>
            {devices.map(device => (
              <DeviceRow key={device.uuid} device={device} />
            ))}
            <tr>
              <td colSpan={2}><RemoveButton type="submit">{t('remove')}</RemoveButton></td>
            </tr>
          </tbody>
        </table>
      </form>
    </main>
  );
}