"use server";
import { Invoice } from "@/lib/smartpayment/types";
import { AuthError, BogdError, ErrorCode } from "@/lib/utils";

const HOST = process.env.PAYMENT_API_HOST as string;

export async function fetchInvoices() {
  // const session = aw ait getServerSession();
  const registrationId = "6356745";

  const body = `{
    "header": {
        "from_": {
            "system_owner": "BogdMobile",
            "institution_id": "5903858",
            "institution_name": "Богдбанк"
        },
        "to_": {
            "system_owner": "MOF",
            "institution_id": "9131787",
            "institution_name": "Төрийн сан"
        },
        "version": "1.0",
        "bussines_service": "Invoice",
        "bussines_message_type": "Bank",
        "creation_date": "2023-09-13T16:51:48.606Z",
        "expire_date": "2024-11-13T16:51:48.606Z",
        "timestamp": "2023-09-13T16:51:48.606Z"
    },
    "detail": {
        "payer_reg": "${registrationId}"
    }
  }`;

  var response = null;

  try {
    response = await fetch(HOST + "/invoice", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });
  } catch (e) {
    // console.debug("fetch error");
    // console.debug("url:", HOST + api.path);
    if (response) {
      // console.debug("response.text: ", await response.text());
    }
    if (!(typeof e === "string")) {
      e = new Error(e as string);
    }
    throw new BogdError(ErrorCode.FetchError, null, (e as Error).message);
  }
  if (!response?.ok) {
    // console.debug("response NOT ok");
    // console.debug("url:", HOST + api.path);
    const error_rsp_txt = await response.text();
    // console.debug("response.text: ", error_rsp_txt);

    if (response.status === 401) {
      throw new AuthError(
        ErrorCode.TokenExpired,
        null,
        "token expired relogin"
      );
    }
    throw new BogdError(
      ErrorCode.FetchError,
      response,
      "fetch response NOT ok"
    );
  }

  return (await response.json())?.detail as Invoice[];
}
