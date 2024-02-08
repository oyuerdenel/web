'use server';
import { unstable_noStore as noStore } from 'next/cache';
import { APIS, postApi } from "@/data/api";

import { revalidatePath } from 'next/cache';

export const fetchDevices = async () => {
  noStore();
  const resp = await postApi(APIS.DEVICE_LIST, {});
  return resp.data.device_list;
}


export const removeDevices = async (formData: FormData) => {
  const uuids = formData.getAll('uuid');
  await Promise.all(uuids.map(uuid => {
    return removeDevice(uuid, true);
  }));
  revalidatePath('/devices');
}


export const removeDevice = async (uuid: string, skipRevalidation: boolean = false) => {
  await postApi(APIS.DEVICE_REMOVE, { device_uuid: uuid });
  if (!skipRevalidation) {
    revalidatePath('/devices');
  }
}