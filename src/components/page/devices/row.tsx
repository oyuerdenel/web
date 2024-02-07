"use client";

import { Checkbox } from "@nextui-org/react";
import { RemoveButton } from "@/components/molecules";
import { removeDevice } from "@/actions/device";
import { Device } from "@/type";

export function DeviceRow({ device }: {device: Device}) {
  return ( <tr key={device.uuid}>
    <td><Checkbox name="uuid" value={device.uuid} readOnly={device.is_current} /></td>
    <td>{device.device_name}</td>
    <td>{device.os_version}</td>
    <td>{device.last_used}</td>
    {(true || !device.is_current) && <td><RemoveButton onPress={async () => {
      await removeDevice(device.uuid);
    }}>Хасах</RemoveButton>
    </td>}
  </tr>)
}