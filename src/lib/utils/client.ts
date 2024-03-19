"use client";

import { BogdResponse } from "@/type";
import { errorTypes, AuthError, BogdError } from "./index";
import { refreshToken } from "@/actions/security";

export async function processResponse(rsp: BogdResponse<any>): Promise<any> {
  if (rsp.doRefreshToken) await refreshToken();

  if (rsp.error && errorTypes.indexOf(rsp.error) > -1) {
    switch (rsp.error) {
      case "auth-error":
        throw new AuthError(rsp.code, rsp.data, rsp.message);

      case "bogd-error":
        throw new BogdError(rsp.code, rsp.data, rsp.message);
    }
  } else {
    return rsp.data;
  }
}
