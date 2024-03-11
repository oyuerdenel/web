'use server'

import { getServerSession } from "next-auth/next"

import { authOptions } from "@/app/auth.config";
import { VerificationMethod, VerificationType, callApi, APIS } from "@/lib/data/api";
import { BogdError, AuthError, ErrorCode, errorResponse, dataResponse, getJwtPayload } from "@/utils";
import { BogdResponse } from "@/type";


export async function requestResetPassword(prevState: BogdResponse, formData: FormData) {
  const rawFormData = {
    email: formData.get('email'),
    username: formData.get('username')
  }

  console.log('rawFormData: ', rawFormData);
  let rsp: { success: boolean, message?: string | null } = { success: false };

  try {
    rsp = await callApi(APIS.FORGOT_PASSWORD, rawFormData);
  } catch (e) {
    return errorResponse(e);
  }
  console.log('rsp: ', rsp);
  if (rsp?.success) {
    return dataResponse({ message: rsp.message });
  }
  return errorResponse(new BogdError(ErrorCode.RemoteError, null, rsp.message));
}

export async function sendConfirmation(formData: FormData) {
  const session = await getServerSession(authOptions);

  if (session) {
    const method = formData.get('method') as VerificationMethod
    const resp = await callApi(APIS.REQUEST_2FA, {
      v_type: 'NEW_DEVICE' as VerificationType,
      v_method: getMethod(method),
      v_value: session?.user[method]
    });

    return dataResponse({ message: resp.message, v_id: resp.data.v_id });
  }


  return errorResponse(new AuthError(ErrorCode.Unauthorized, null, 'No session user found'));
}

export async function confirmCode(formData: FormData) {
  const resp = await callApi(APIS.VERIFY_CODE, {
    v_id: formData.get('v_id'),
    v_code: formData.get('code')
  });
  // console.debug('resp', resp);
  if (resp?.data?.verified) {
    return dataResponse({ message: resp.message });
  }

  return errorResponse(new BogdError(ErrorCode.ApiSpecificError, null, resp.message));
}

export async function getUser() {
  const session = await getServerSession(authOptions);

  return session?.user;
}

export async function getRoles() {
  const session = await getServerSession(authOptions);

  return session?.roles;
}

export async function getSessionExpiresAt() {
  const session = await getServerSession(authOptions);
  var token = null;
  if (session && (token = getJwtPayload(session?.remoteAccessToken))) {
    return token.exp;
  }
  return null;
}

export async function getClientSession() {
  const session = await getServerSession(authOptions);
  var token = null;
  if (session) {
    token = getJwtPayload(session?.remoteAccessToken);
    return {
      user: session?.user,
      roles: session?.roles,
      exp: token?.exp
    };
  }
  return { user: null, session: null, exp: null };
}

function getMethod(m: VerificationMethod) {
  switch (m) {
    default:
    case 'mobile':
      return 'PHONE';
    case 'email':
      return 'EMAIL';
  }
}