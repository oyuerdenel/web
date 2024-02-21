'use server';
import { unstable_noStore as noStore } from 'next/cache';
import { APIS, postApi } from "@/data/api";

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { AuthError, BogdError, errorResponse, dataResponse } from '@/utils';

export const fetchDevices = async () => {
  noStore();
  try {
    const resp = await postApi(APIS.DEVICE_LIST, {});
    return dataResponse(resp.data.device_list);
  } catch (e) {
    return errorResponse(e);
  }
}


export const removeDevices = async (formData: FormData) => {
  const uuids = formData.getAll('uuid');
  try {
    await Promise.all(uuids.map(uuid => {
      return removeDevice(uuid, true);
    }));
    revalidatePath('/devices');
  } catch (e) {
    return errorResponse(e);
  }
}


export const removeDevice = async (uuid: string, skipRevalidation: boolean = false) => {
  /**
   * the following fails with generic error on client side
   * throw new AuthError('test-error', null, 'auth error test');
   */

  /**
   * following is consumed correctly on the client side
   *
   * return {
   *   error: 'auth-error',
   *   code: 'token-expired',
   *   message: 'test',
   *   data: null
   * };
   */
  try {
    await postApi(APIS.DEVICE_REMOVE, { device_uuid: uuid });
    if (!skipRevalidation) {
      revalidatePath('/devices');
    }
  } catch (e) {
    if (!skipRevalidation) {
      return errorResponse(e);
    } else {
      throw e
    }
  }
}
