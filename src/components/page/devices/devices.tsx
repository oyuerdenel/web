import { removeDevices } from "@/actions/device";

import { RemoveButton } from "@/components/atom";
import { DeviceRow } from "@/components/page/devices/row";
import { Device } from "@/lib/data/types";
import withTranslationsProvider from "@/components/atom/with-translations-provider";

export default function Devices({
  removeLabel,
  devices,
}: {
  removeLabel: string;
  devices: Device[];
}) {
  const DeviceRowClient = withTranslationsProvider(DeviceRow, ["global"]);
  const formAction = (formData: FormData) => {
    removeDevices(formData);
  };

  return (
    <form action={formAction}>
      <table>
        <tbody>
          {devices.map((device) => (
            <DeviceRowClient key={device.uuid} device={device} />
          ))}
          <tr>
            <td colSpan={2}>
              <RemoveButton type="submit">{removeLabel}</RemoveButton>
            </td>
          </tr>
        </tbody>
      </table>
    </form>
  );
}
