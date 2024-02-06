
import { Checkbox } from "@nextui-org/react";
import { fetchDevices, removeDevices, removeDevice } from "@/actions/device";
import { RemoveButton } from "@/components/molecules";

export default async function DevicesPage() {
  var devices = [];
  try {
    devices = await fetchDevices();
    console.log(devices);
  } catch (e) {
    console.log(e);
  }
  return (
    <main className="container ">
      <h3>Devices</h3>
      <form action={removeDevices}>
        <table>{
          devices.map(device => (
            <tr key={device.uuid}>
              <td><Checkbox name="uuid" value={device.uuid} readOnly={device.is_current} /></td>
              <td>{device.uuid}</td>
              <td>{device.device_name}</td>
              <td>{device.os_version}</td>
              <td>{device.last_used}</td>
              {(true || !device.is_current) && <td><RemoveButton onPress={async () => {
                await removeDevice(device.uuid);
              }}>Хасах</RemoveButton>
              </td>}
            </tr>
          ))
        }
          <tr>
            <td colSpan={2}><RemoveButton type="submit">Хасах</RemoveButton></td>
          </tr>

        </table>
      </form>
    </main>
  );
}