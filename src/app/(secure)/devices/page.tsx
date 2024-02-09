import { fetchDevices, removeDevices } from "@/actions/device";

import { redirect } from 'next/navigation'
import { RemoveButton } from "@/components/molecules";
import { DeviceRow } from "@/components/page/devices/row";
import { Device } from "@/type";
import { AuthError, processResponse } from "@/utils";

export default async function DevicesPage() {
  var devices: Device[] = [];
  try {
    devices = processResponse(await fetchDevices());
    console.log(devices);
  } catch (e) {
    console.log('e', e.message);
    if (e instanceof AuthError) {
      redirect(`/login?callbackUrl=/devices`);
    }
  }

  return (
    <main className="container ">
      <h3>Devices</h3>
      <form action={removeDevices}>
        <table>
          <tbody>
            {devices.map(device => (
              <DeviceRow key={device.uuid} device={device} />
            ))}
            <tr>
              <td colSpan={2}><RemoveButton type="submit">Хасах</RemoveButton></td>
            </tr>
          </tbody>
        </table>
      </form>
    </main>
  );
}