'use server'

import { getServerSession } from "next-auth/next"

import { authOptions } from "@/app/auth.config";
import { VerificationMethod, VerificationType, requestConfirmationCode, verifyCode } from "@/data/api";
import { BogdError, ErrorCode } from "@/utils";
import { cookies, headers } from 'next/headers';

export async function sendConfirmation(formData: FormData) {
  console.log('form data', formData);

  const data = {
    type: 'NEW_DEVICE' as VerificationType,
    method: formData.get('method') as VerificationMethod,
    uuid: cookies().get('uuid')?.value,
    userAgent: headers().get('User-Agent')
  }

  const resp = await requestConfirmationCode(data);

  console.debug('resp', resp);
  return { message: resp.message, v_id: resp.data.v_id }
}

export async function confirmCode(formData: FormData) {
  const rememberDevice = formData.get('remember_this_device');

  const data = {
    code: formData.get('code'),
    v_id: formData.get('v_id'),
    uuid: cookies().get('uuid')?.value,
    userAgent: headers().get('User-Agent')
  }
  const resp = await verifyCode(data);
  // console.debug('resp', resp);
  if (resp?.data?.verified) {
    return { code: 0, message: resp.message };
  }

  throw new BogdError(ErrorCode.ApiSpecificError, null, resp.message);
}


export async function getUser() {
  const session = await getServerSession(authOptions);

  return session?.user;
}