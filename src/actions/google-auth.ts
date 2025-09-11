"use server";
import Api, { APIS, callApi } from "@/lib/data/api.server";
import { ApiResponse, QRCodeResponse, QRRequestBody } from "@/lib/data/types";
import { dataResponse, errorResponse } from "@/lib/utils";
import { BogdResponse } from "@/types";
import { id } from "date-fns/locale";

// export async function fetchQR() {
//   try {
//     const resp = (await callApi(APIS.QR_CODE, {
//       v_type : "TXN_PWD"
//     })) as ApiResponse<QRCodeResponse>;
//     console.log("resp",resp)
//     if (!resp.success) return errorResponse(new Error(resp.message));
//     return dataResponse(resp.data) as BogdResponse<QRCodeResponse>;
//   } catch (e) {
//     // console.log("transaction.rsp: ", response);
//     return errorResponse(e);
//   }
// }
export const fetchQRCode = async () => {
  try {
    const resp = (await Api.getQRCode()) as ApiResponse<QRCodeResponse>;
    return dataResponse(resp.data);
  } catch (e) {
    return errorResponse(e);
  }
};

export const fetchQRSet = async (body: QRRequestBody) => {
  try {
    const resp = (await Api.getQRSet(body)) as ApiResponse<any>;
    return resp.message;
  } catch (e) {
    return errorResponse(e);
  }
};

export const fetQROff = async() => {
  try{
    const resp = (await Api.getQROff()) as ApiResponse<any>;
    console.log("resp:::", resp)
    return resp;
  }
  catch (e) {
    return errorResponse(e);
  }
}
