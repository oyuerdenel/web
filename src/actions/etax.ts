"use server";
import { authOptions } from "@/app/auth.config";
import Api, { APIS, callApi } from "@/lib/data/api.server";
import { EmongoliaInvoiceResponse, EmongoliaRequest, InvoicePaymentBody, PayInvoiceFunction, PaymentResponseBody } from "@/lib/data/etax.types";
import { ApiResponse, EtaxAssetResponse } from "@/lib/data/types";
import {
  AuthError,
  BogdError,
  dataResponse,
  ErrorCode,
  errorResponse,
} from "@/lib/utils";
import { isCorporateSession } from "@/lib/utils/server";
import { BogdResponse } from "@/types";
import { getServerSession } from "next-auth";

export const byAsset = async (value: string) => {
  let rsp: ApiResponse<EtaxAssetResponse>;
  try {
    rsp = await Api.etax.searchByAsset(value);
    if (!rsp.success) {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, rsp.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }

  return dataResponse(rsp.data);
};

export const byInvoice = async (value: string) => {
  let rsp: ApiResponse<EtaxAssetResponse>;
  try {
    rsp = await Api.etax.searchByInvoice(value);
    if (!rsp.success) {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, rsp.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }

  return dataResponse(rsp.data);
};

export const payInvoice = async (body: InvoicePaymentBody) => {
  const session = await getServerSession(authOptions);

  if (!session)
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, "please-relogin")
    );

  const isCorporate = isCorporateSession(session);

  let payInvoiceFunction: PayInvoiceFunction;
  if(isCorporate) {
    payInvoiceFunction = Api.etax.corpPay;
  } else {
    payInvoiceFunction = Api.etax.pay;
  }

  let rsp: ApiResponse<PaymentResponseBody>;
  try {
    rsp = await payInvoiceFunction(body);
    if (!rsp.success) {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, rsp.message)
      );
    }

    return dataResponse(rsp.data) as BogdResponse<PaymentResponseBody>;
  } catch (e) {
    return errorResponse(e);
  }

};


export const fetchEmongolia = async () => {
  const session = await getServerSession(authOptions);

  if (!session)
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, "please-relogin")
    );


  const register_code = session.user.regNo;

  let rsp: ApiResponse<EmongoliaInvoiceResponse>;
  try {
    rsp = await Api.etax.emongolia(register_code);
    if (!rsp.success) {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, rsp.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }

  return dataResponse(rsp.data);
};
export const reqPayEmongolia = async (body: EmongoliaRequest) => {
  let rsp: ApiResponse<EmongoliaInvoiceResponse>;

  const session = await getServerSession(authOptions);

  if (!session)
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, "please-relogin")
    );

  const register_code = session.user.regNo;

  body.register_code = register_code;

  try {
    rsp = await Api.etax.payEmongolia(body);
    if (!rsp.success) {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, rsp.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }

  return dataResponse(rsp.data);
};

