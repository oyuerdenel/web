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
import { errorResponse, dataResponse } from "@/utils";
import { cookies } from "next/headers";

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

  if (resp._set_cookie) {
    try {
      cookies().set(
        SESSION_COOKIE_NAME,
        resp._set_cookie,
        SESSION_COOKIE_OPTIONS
      );
    } catch (e) {}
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

  if (resp._set_cookie) {
    try {
      cookies().set(
        SESSION_COOKIE_NAME,
        resp._set_cookie,
        SESSION_COOKIE_OPTIONS
      );
    } catch (e) {}
  }
  return dataResponse(resp.data.device_list);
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
      if (resps[0]._set_cookie) {
        try {
          cookies().set(
            SESSION_COOKIE_NAME,
            resps[0]._set_cookie,
            SESSION_COOKIE_OPTIONS
          );
        } catch (e) {}
      }
    }
    revalidatePath("/devices");
    return dataResponse(true);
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
    if (resp._set_cookie) {
      try {
        cookies().set(
          SESSION_COOKIE_NAME,
          resp._set_cookie,
          SESSION_COOKIE_OPTIONS
        );
      } catch (e) {}
    }
    revalidatePath("/devices");
    return dataResponse(true);
  } catch (e) {
    return errorResponse(e);
  }
};

const internalRemoveDevice = function (uuid: string) {
  return callApi(APIS.DEVICE_REMOVE, { device_uuid: uuid });
};
