"use server"
import { removeDevices } from "@/actions/device";

import { RemoveButton } from "@/components/atom";
import { DeviceRow } from "@/components/page/devices/row";
import { Device } from "@/lib/data/types";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

export default async function Devices({
  removeLabel,
  devices,
}: {
  removeLabel: string;
  devices: Device[];
}) {
  const DeviceRowClient = withTranslationsProvider(DeviceRow, ["global"]);

  return (
    // @ts-ignore
    <form action={removeDevices}>
      <Table>
        <TableBody>
          {devices.map((device) => (
            <DeviceRowClient key={device.uuid} device={device} />
          ))}
          <TableRow>
            <TableCell colSpan={2}>
              <RemoveButton type="submit">{removeLabel}</RemoveButton>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </form>
  );
}
