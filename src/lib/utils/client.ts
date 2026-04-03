"use client";

import { BogdResponse } from "@/types";
import { errorTypes, AuthError, BogdError } from "./index";
import Cookies from "js-cookie";
import { SESSION_COOKIE_NAME } from "../data/api";

import { useEffect, useRef } from "react";

export function useUpdateEffect(effect: (args: { isActive: boolean }) => void | Promise<void>, deps: React.DependencyList) {
  const isFirst = useRef(true);
  const cleanupRef = useRef(undefined as void | (() => void));

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }

    let isActive = true;

    const run = async () => {
      // run previous cleanup before next effect (React does this too, but we mirror it safely for async)
      if (typeof cleanupRef.current === "function") {
        cleanupRef.current();
      }

      const cleanup = await effect({ isActive });

      if (typeof cleanup === "function") {
        cleanupRef.current = cleanup;
      }
    };

    run();

    return () => {
      isActive = false;

      if (typeof cleanupRef.current === "function") {
        cleanupRef.current();
      }
    };
  }, deps);
}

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

export async function fetchApi(
  action: string,
  data?: object,
  args: any[] = [],
) {
  // console.log("fetchApi action:", action);

  const url = `/b-api`;

  const makeRequest = async (token?: string | null) => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const resp = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        action,
        args,
        data: data ? JSON.stringify(data) : undefined,
      }),
      credentials: "include",
    });
    return resp;
  };

  // first try with whatever token we have (from next-auth session)
  let token = Cookies.get(SESSION_COOKIE_NAME);
  let response = await makeRequest(token);

  // attempt to parse JSON (guarded)
  let parsed: any | null = null;
  try {
    parsed = (await response.json()) as any;
  } catch (e) {
    // non-json response
    if (!response.ok && response.status === 401) {
      throw new AuthError(String(response.status), null, response.statusText);
    } else {
      throw new BogdError(
        "non-json-response",
        null,
        "Received non-JSON response from server",
      );
    }
  }
  return parsed;
}
