"use server";
import { unstable_noStore as noStore } from "next/cache";
import {
  APIS,
  callApi,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
  url,
  options,
  response,
  error,
} from "@/lib/data/api.server";

import { revalidatePath } from "next/cache";
import { errorResponse, dataResponse } from "@/lib/utils";

/**
 * fetch devices using callApi
 *
 * @returns
 */
export const fetchDevices = async () => {
  var resp = null;
  try {
    resp = await callApi(APIS.DEVICE_LIST, {}, { cache: "no-store" });
  } catch (e) {
    return errorResponse(e);
  }

  return dataResponse(resp.data.device_list);
};

/**
 * fetch devices using fetch
 *
 *
 * @returns
 */
export const fetchDevices2 = async () => {
  var resp = null;
  var fetchResponse = null;
  try {
    fetchResponse = await fetch(
      url(APIS.DEVICE_LIST),
      await options(APIS.DEVICE_LIST)
    );
    resp = await response(fetchResponse, APIS.DEVICE_LIST);
  } catch (e) {
    return errorResponse(error(e, fetchResponse));
  }

  return dataResponse(resp.data.device_list, resp);
};

export const removeDevices = async (formData: FormData) => {
  const uuids = formData.getAll("uuid");
  try {
    const resps = await Promise.all(
      uuids.map((uuid) => {
        return internalRemoveDevice(uuid as string);
      })
    );
    if (resps.length > 0) {
      revalidatePath("/devices");
      return dataResponse(true, resps[0]);
    }
    return dataResponse(false);
  } catch (e) {
    return errorResponse(e);
  }
};

export const removeDevice = async (uuid: string) => {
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
    const resp = await internalRemoveDevice(uuid);
    revalidatePath("/devices");
    return dataResponse(true, resp);
  } catch (e) {
    return errorResponse(e);
  }
};

const internalRemoveDevice = function (uuid: string) {
  return callApi(APIS.DEVICE_REMOVE, { device_uuid: uuid });
};
