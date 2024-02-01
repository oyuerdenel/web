'use server'

import { getServerSession } from "next-auth/next"

import { authOptions } from "@/app/auth.config";
import { requestConfirmationCode, verifyCode } from "@/data/api";
import { BogdError, ErrorCode } from "@/utils";
import { cookies } from 'next/headers'

export async function sendConfirmation(formData: FormData) {
  console.log('form data', formData);
  const data = {
    type: 'NEW_DEVICE',
    method: formData.get('method'),
    uuid: cookies().get('uuid')?.value
  }

  try {
    const resp = await requestConfirmationCode(data);
  } catch (e) {
    if (e instanceof BogdError) {
      return { code: e.code, message: e.message };
    } else if (e instanceof Error) {
      return { code: ErrorCode.UnknownError, message: e.message };
    } else {
      return { code: ErrorCode.UnknownError, message: e };
    }
  }

  console.debug('resp', resp);
  // mutate data
  // revalidate cache
  return { code: 0, message: resp.message, v_id: resp.data.v_id }
}

export async function confirmCode(formData: FormData) {
  const rememberDevice = formData.get('remember_this_device');

  const data = {
    code: formData.get('code'),
    v_id: formData.get('v_id'),
    uuid: cookies().get('uuid')?.value
  }

  try {
    const resp = await verifyCode(data);
    // console.debug('resp', resp);
    if (resp?.data?.verified) {
      return { code: 0, message: resp.message };
    } else {
      return { code: 1, message: resp.message };
    }
  } catch (e) {
    if (e instanceof BogdError) {
      return { code: e.code, message: e.message };
    } else if (e instanceof Error) {
      return { code: ErrorCode.UnknownError, message: e.message };
    } else {
      return { code: ErrorCode.UnknownError, message: e };
    }
  }

}


export async function getUser() {
  const session = await getServerSession(authOptions);

  return session?.user;
}