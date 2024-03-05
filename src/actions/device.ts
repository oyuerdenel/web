'use server';
import { unstable_noStore as noStore } from 'next/cache';
import { APIS, callApi, SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from "@/lib/data/api";

import { revalidatePath } from 'next/cache';
import { errorResponse, dataResponse } from '@/utils';
import { cookies } from 'next/headers';

export const fetchDevices = async () => {
  noStore();
  var resp = null;
  try {
    resp = await callApi(APIS.DEVICE_LIST, {});
  } catch (e) {
    return errorResponse(e);
  }

  if (resp._set_cookie) {
    try {
      cookies().set(SESSION_COOKIE_NAME, resp._set_cookie, SESSION_COOKIE_OPTIONS);
    } catch (e) { }
  }
  return dataResponse(resp.data.device_list);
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


export const removeDevice = async (uuid: string, iterated: boolean = false) => {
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
    const resp = await callApi(APIS.DEVICE_REMOVE, { device_uuid: uuid });
    if (!iterated) {
      if (resp._set_cookie) {
        cookies().set(SESSION_COOKIE_NAME, resp._set_cookie, SESSION_COOKIE_OPTIONS);
      }
      revalidatePath('/devices');
    }
  } catch (e) {
    if (!iterated) {
      return errorResponse(e);
    } else {
      throw e
    }
  }
}
