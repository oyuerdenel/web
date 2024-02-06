'use server';

import { APIS, postApi } from "@/data/api";

export const fetchDevices = async () => {
  const resp = await postApi(APIS.DEVICE_LIST, {});
  return resp.data.device_list;
}


export const removeDevices = async (formData: FormData) => {
  const uuids = formData.getAll('uuid');

  await Promise.all(uuids.map(uuid => {
    return removeDevice(uuid);
  }));

}


export const removeDevice = async (uuid: string) => {
  await postApi(APIS.DEVICE_REMOVE, { device_uuid: uuid });
}