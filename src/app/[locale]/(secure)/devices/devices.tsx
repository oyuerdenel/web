import { fetchDevices2, removeDevices } from "@/actions/device";

import { RemoveButton } from "@/components/atom";
import { DeviceRow } from "@/components/page/devices/row";
import { Device } from "@/lib/data/types";
import { processResponse } from "@/utils";

export default async function ({ removeLabel }: { removeLabel: string }) {
  var devices: Device[] = processResponse(await fetchDevices2());

  return <form action={removeDevices}>
    <table>
      <tbody>
        {devices.map(device => (
          <DeviceRow key={device.uuid} device={device} />
        ))}
        <tr>
          <td colSpan={2}><RemoveButton type="submit">{removeLabel}</RemoveButton></td>
        </tr>
      </tbody>
    </table>
  </form>
}