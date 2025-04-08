"use server";
import { authOptions } from "@/app/auth.config";
import { callApi } from "@/lib/data/api.server";
import { ApiResponse } from "@/lib/data/types";
import { AuthError, dataResponse, ErrorCode, errorResponse } from "@/lib/utils";
import { ApiObject, BogdResponse } from "@/types";
import { getServerSession } from "next-auth";

export const fetchData = async <T>(api: ApiObject, body?: any) => {
  const session = await getServerSession(authOptions);
  if (!session)
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, "please-relogin")
    );
  try {
    const resp = (await callApi(api, body)) as ApiResponse<T>;
    return dataResponse(resp.data) as BogdResponse<T>;
  } catch (e) {
    return errorResponse(e);
  }
};
