"use client";

import { BogdResponse } from "@/types";
import { errorTypes, AuthError, BogdError } from "./index";
import { refreshToken } from "@/actions/security";

export function processResponse(rsp: BogdResponse<any>): any {
  if (!rsp) return undefined;
  /**
   * refreshToken makes the whole page reload,
   * currently disabled as this is undesirable effect that is
   * run on each api request, almost run on every action
   */
  // if (rsp?.doRefreshToken) refreshToken().then();

  if (
    rsp.error &&
    typeof rsp.error == "string" &&
    errorTypes.indexOf(rsp.error) > -1
  ) {
    switch (rsp.error) {
      case "auth-error":
        throw new AuthError(rsp.code as string, rsp.data, rsp.message);

      case "bogd-error":
        throw new BogdError(rsp.code as string, rsp.data, rsp.message);
    }
  } else {
    return rsp?.data ?? undefined;
  }
}
