"use server";
import { APIS, callApi, options } from "@/lib/data/api.server";
import { errorResponse, dataResponse } from "@/lib/utils";
import {
  LocationResponse,
  ApiResponse
} from "@/lib/data/types";
import { BogdResponse } from "@/types";

// Serverees locationii API-g duudaj baina.
export const fetchLocations = async () => {
  try {
    const resp = (await callApi(
      APIS.LOCATIONS
    )) as ApiResponse<LocationResponse>;
    return dataResponse(resp.data) as BogdResponse<LocationResponse>;
  } catch (e) {
    return errorResponse(e);
  }
};
