"use server";

import { authOptions } from "@/app/auth.config";
import Api from "@/lib/bpay";
import { Bill, BpayResponse, Invoice, Payment } from "@/lib/bpay/types";
import { dataResponse, errorResponse } from "@/lib/utils";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export async function login() {
  const { accessToken, refreshToken } = await Api.login();
  cookies().set("bpay-access-token", accessToken);
  cookies().set("bpay-refresh-token", refreshToken);

  const session = await getServerSession(authOptions);
  if (!session) {
    return errorResponse(new Error("no access token"));
  }

  if (!session?.user.id) {
    return errorResponse(new Error("invalid user id"));
  }

  var bpayCode = null;
  var registration = null;
  var doRegister = false;
  try {
    bpayCode = await Api.checkUser(accessToken, session.user.id + "BOGD");
  } catch (e) {
    doRegister = true;
  }

  if (doRegister) {
    try {
      registration = await Api.registerUser(
        accessToken,
        session.user.id + "BOGD",
        session.user?.email ?? "none@none.nn"
      );

      bpayCode = registration.code;
    } catch (e) {
      return errorResponse(e);
    }
  }

  await Api.loginUser(accessToken, session.user.id + "BOGD", bpayCode);

  if (registration) {
    return dataResponse(registration);
  }
  return dataResponse({ message: "success" });
}

export async function fetchAimags() {
  const accessToken = cookies().get("bpay-access-token")?.value;
  if (!accessToken) {
    throw Error("no access token");
  }
  return await Api.fetchAimagHot(accessToken);
}

export async function fetchSoums(aimagId: number) {
  const accessToken = cookies().get("bpay-access-token")?.value;
  if (!accessToken) {
    return errorResponse(new Error("no access token"));
  }
  return await Api.fetchSoumDuureg(accessToken, aimagId);
}

export async function fetchKhoroos(aimagId: number, soumId: number) {
  const accessToken = cookies().get("bpay-access-token")?.value;
  if (!accessToken) {
    throw new Error("no access token");
  }
  return await Api.fetchKhorooBag(accessToken, aimagId, soumId);
}
export async function searchByAddress(prevState: any, formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session) {
    throw new Error("auth");
  }

  const aimagId = +(formData.get("aimagId")?.toString() ?? 0);
  const soumId = +(formData.get("soumId")?.toString() ?? 0);
  const khorooId = +(formData.get("khorooId")?.toString() ?? 0);
  const bairNum = formData.get("bairNum")?.toString() ?? undefined;
  const haalgaNum = formData.get("haalgaNum")?.toString() ?? undefined;

  const accessToken = cookies().get("bpay-access-token")?.value;
  if (!accessToken) {
    throw Error("no access token");
  }

  try {
    const response = await Api.searchByAddress(
      accessToken,
      session?.user.id + "BOGD",
      aimagId,
      soumId,
      khorooId,
      bairNum,
      haalgaNum
    );

    if (!response.responseCode && response?.responseMsg)
      return response.responseMsg;

    if (!Array.isArray(response.data))
      return "invalid response, expected array";

    return response.data;
  } catch (e) {
    if (!(e instanceof Error)) {
      return e as string;
    }

    return e.message;
  }
}

export async function createBillGroup(prevState: any, formData: FormData) {
  const name = formData.get("group-name")?.toString() ?? undefined;
  if (!name) {
    throw Error("name of new bill group required");
  }
  const session = await getServerSession(authOptions);
  if (!session) {
    throw Error("auth");
  }

  const accessToken = cookies().get("bpay-access-token")?.value;
  if (!accessToken) {
    throw Error("no access token");
  }

  try {
    const response = await Api.createBillGroup(
      accessToken,
      session?.user.id + "BOGD",
      name
    );
    revalidatePath("/bpay");
    return dataResponse(response);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function fetchBillGroups(page = 1, perPage = 10) {
  const session = await getServerSession(authOptions);
  if (!session) {
    throw Error("auth");
  }

  const accessToken = cookies().get("bpay-access-token")?.value;
  if (!accessToken) {
    throw Error("no access token");
  }

  try {
    const response = await Api.fetchBillGroups(
      accessToken,
      session?.user.id + "BOGD",
      page,
      perPage
    );
    return dataResponse(response);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function fetchBills(groupId: number) {
  const session = await getServerSession(authOptions);
  if (!session) {
    throw Error("auth");
  }

  const accessToken = cookies().get("bpay-access-token")?.value;
  if (!accessToken) {
    throw Error("no access token");
  }

  try {
    const response = await Api.fetchBills(
      accessToken,
      session?.user.id + "BOGD",
      groupId
    );
    return dataResponse(response);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function fetchBillsForCid(cid: string) {
  if (!cid) {
    throw Error("cid required");
  }
  const session = await getServerSession(authOptions);
  if (!session) {
    throw Error("auth");
  }

  const accessToken = cookies().get("bpay-access-token")?.value;
  if (!accessToken) {
    throw Error("no access token");
  }

  try {
    const response = await Api.fetchBillsForCid(
      accessToken,
      session?.user.id + "BOGD",
      cid
    );
    return dataResponse(response) as BpayResponse<Payment[]>;
  } catch (e) {
    return errorResponse(e);
  }
}

export async function addBill(groupId: number, billId: number) {
  if (!groupId) {
    throw Error("name of new bill group required");
  }
  const session = await getServerSession(authOptions);
  if (!session) {
    throw Error("auth");
  }

  const accessToken = cookies().get("bpay-access-token")?.value;
  if (!accessToken) {
    throw Error("no access token");
  }

  try {
    const response = await Api.addBill(
      accessToken,
      session?.user.id + "BOGD",
      groupId,
      [billId]
    );
    return dataResponse(response);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function createInvoice(
  bills: Bill[],
  vatId: undefined | null | string
) {
  if (!bills) {
    throw Error("no bills provided");
  }
  const session = await getServerSession(authOptions);
  if (!session) {
    throw Error("auth");
  }

  const accessToken = cookies().get("bpay-access-token")?.value;
  if (!accessToken) {
    throw Error("no access token");
  }

  try {
    const response = (await Api.createInvoice(
      accessToken,
      session?.user.id + "BOGD",
      bills
    )) as BpayResponse<Invoice>;
    await Api.createQpayInvoice(
      accessToken,
      session?.user.id + "BOGD",
      response.data.id,
      !!vatId,
      vatId ?? undefined
    );
    return dataResponse(response);
  } catch (e) {
    return errorResponse(e);
  }
}
