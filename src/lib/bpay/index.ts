import { BiListCheck } from "react-icons/bi";
import { BogdError, encodeFormBody } from "../utils";
import { Bill } from "./types";

const HOST = process.env.BPAY_HOST;

const login = async () => {
  const resp = await fetch(`${HOST}/users/api/v1/user/oauth/token` as string, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
    },
    body: encodeFormBody({
      username: process.env.BPAY_USERNAME,
      password: process.env.BPAY_PASSWORD,
    }),
  });

  if (!resp.ok || resp.status != 200) {
    throw new BogdError("bpay-error", null, "login failed, response error");
  }

  const json = await resp.json();
  if (!json?.data?.accessToken || !json?.data?.refreshToken) {
    throw new BogdError(
      "bpay-error",
      null,
      "login failed, invalid response, missing accessToken and refreshToken"
    );
  }
  const { accessToken, refreshToken } = json.data;
  return { accessToken, refreshToken };
};

const checkUser = async (accessToken: string, userId: string) => {
  const resp = await fetch(`${HOST}/payment/api/v1/customer/check` as string, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ userId }),
  });

  if (!resp.ok || resp.status != 200) {
    throw new BogdError(
      "bpay-error",
      null,
      "check user failed, response error"
    );
  }

  const json = await resp.json();

  if (!json?.responseCode) {
    if (json?.responseMsg) {
      throw new BogdError("bpay-error", null, json.responseMsg);
    }

    throw new BogdError("bpay-error", null, "unknown error");
  }
  return json?.data;
};

const loginUser = async (
  accessToken: string,
  userId: string,
  bpayCode: string
) => {
  const resp = await fetch(`${HOST}/payment/api/v1/customer/login` as string, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ userId, bpayCode }),
  });

  if (!resp.ok || resp.status != 200) {
    throw new BogdError(
      "bpay-error",
      null,
      "login user failed, response error"
    );
  }

  const json = await resp.json();

  if (!json?.responseCode) {
    if (json?.responseMsg) {
      throw new BogdError("bpay-error", null, json.responseMsg);
    }

    throw new BogdError("bpay-error", null, "unknown error");
  }
  return json?.data;
};

const registerUser = async (
  accessToken: string,
  userId: string,
  email: string
) => {
  const resp = await fetch(
    `${HOST}/payment/api/v1/customer/register` as string,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ userId, email }),
    }
  );

  if (!resp.ok || resp.status != 200) {
    throw new BogdError("bpay-error", null, "login failed, response error");
  }

  const json = await resp.json();

  if (!json?.responseCode) {
    if (json?.responseMsg) {
      throw new BogdError("bpay-error", null, json.responseMsg);
    }

    throw new BogdError("bpay-error", null, "unknown error");
  }
  return { code: json?.data, message: json.responseMsg };
};

const fetchAimagHot = async (accessToken: string) => {
  const resp = await fetch(`${HOST}/constant/Constant/aimaghot`, {
    method: "GET",
    cache: "force-cache",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!resp.ok || resp.status != 200) {
    throw new BogdError(
      "bpay-error",
      null,
      "aimag hot fetch failed, response error"
    );
  }

  return await resp.json();
};

const fetchSoumDuureg = async (accessToken: string, aimagId: number) => {
  const resp = await fetch(`${HOST}/constant/Constant/sumduureg/${aimagId}`, {
    method: "GET",
    cache: "force-cache",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!resp.ok || resp.status != 200) {
    throw new BogdError(
      "bpay-error",
      null,
      "Сум дүүрэг fetch failed, response error"
    );
  }

  return await resp.json();
};

const fetchKhorooBag = async (
  accessToken: string,
  aimagId: number,
  soumId: number
) => {
  const resp = await fetch(
    `${HOST}/constant/Constant/khoroo/${aimagId}/${soumId}`,
    {
      method: "GET",
      cache: "force-cache",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!resp.ok || resp.status != 200) {
    throw new BogdError(
      "bpay-error",
      null,
      "хороо баг fetch failed, response error"
    );
  }

  return await resp.json();
};

const fetchBair = async (
  accessToken: string,
  aimagId: number,
  soumId: number,
  khorooId: number
) => {
  const resp = await fetch(
    `${HOST}/constant/Constant/bair/${aimagId}/${soumId}/${khorooId}`,
    {
      method: "GET",
      cache: "force-cache",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!resp.ok || resp.status != 200) {
    throw new BogdError(
      "bpay-error",
      null,
      "байр fetch failed, response error"
    );
  }

  return await resp.json();
};

const searchByAddress = async (
  accessToken: string,
  userId: string,
  aimagId: number,
  soumId: number,
  khorooId?: number | null,
  bairNum?: string | undefined,
  haalgaNum?: string | undefined
) => {
  const resp = await fetch(
    `${HOST}/search/api/v1/Search/FindAddress?AimagId=${aimagId}&SumId=${soumId}&KhorooId=${
      khorooId ?? ""
    }&BairNum=${bairNum ?? ""}&XaalgaNum=${haalgaNum ?? ""}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        userId,
      },
    }
  );

  if (!resp.ok || resp.status != 200) {
    throw new BogdError("bpay-error", null, "search failed, response error");
  }

  return await resp.json();
};

const fetchBills = async (
  accessToken: string,
  userId: string,
  groupId: number
) => {
  const resp = await fetch(
    `${HOST}/payment/api/v1/group/bills/${groupId}` as string,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        userId,
      },
    }
  );

  if (!resp.ok || resp.status != 200) {
    throw new BogdError("bpay-error", null, "login failed, response error");
  }

  const json = await resp.json();

  if (!json?.responseCode) {
    if (json?.responseMsg) {
      throw new BogdError("bpay-error", null, json.responseMsg);
    }

    throw new BogdError("bpay-error", null, "unknown error");
  }
  return json;
};

const fetchBillGroups = async (
  accessToken: string,
  userId: string,
  pageNo: number = 1,
  perPage: number = 10,
  sort?: string,
  filter?: any[]
) => {
  const resp = await fetch(`${HOST}/payment/api/v1/group/list` as string, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      userId,
    },
    body: JSON.stringify({
      page_no: pageNo,
      per_page: perPage,
      sort: sort ?? "created_at asc",
      filter: filter ?? [],
    }),
  });

  if (!resp.ok || resp.status != 200) {
    throw new BogdError("bpay-error", null, "login failed, response error");
  }

  const json = await resp.json();

  if (!json?.responseCode) {
    if (json?.responseMsg) {
      throw new BogdError("bpay-error", null, json.responseMsg);
    }

    throw new BogdError("bpay-error", null, "unknown error");
  }
  return json;
};

const createBillGroup = async (
  accessToken: string,
  userId: string,
  name: string
) => {
  const resp = await fetch(`${HOST}/payment/api/v1/group/create` as string, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      userId,
    },
    body: JSON.stringify({ name }),
  });

  if (!resp.ok || resp.status != 200) {
    throw new BogdError("bpay-error", null, "login failed, response error");
  }

  const json = await resp.json();

  if (!json?.responseCode) {
    if (json?.responseMsg) {
      throw new BogdError("bpay-error", null, json.responseMsg);
    }

    throw new BogdError("bpay-error", null, "unknown error");
  }
  return json;
};

const fetchBillsForCid = async (
  accessToken: string,
  userId: string,
  cid: string
) => {
  const resp = await fetch(
    `${HOST}/search/api/v1/Search/FindCid?Cid=${cid}` as string,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        userId,
      },
    }
  );

  if (!resp.ok || resp.status != 200) {
    throw new BogdError("bpay-error", null, "login failed, response error");
  }

  const json = await resp.json();

  if (!json?.responseCode) {
    if (json?.responseMsg) {
      throw new BogdError("bpay-error", null, json.responseMsg);
    }

    throw new BogdError("bpay-error", null, "unknown error");
  }
  return json;
};

const addBill = async (
  accessToken: string,
  userId: string,
  groupId: number,
  ids: number[]
) => {
  const resp = await fetch(
    `${HOST}/payment/api/v1/group/add/bills/${groupId}` as string,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        userId,
      },
      body: JSON.stringify({ billIds: ids }),
    }
  );

  if (!resp.ok || resp.status != 200) {
    throw new BogdError("bpay-error", null, "response error");
  }

  const json = await resp.json();

  if (!json?.responseCode) {
    if (json?.responseMsg) {
      throw new BogdError("bpay-error", null, json.responseMsg);
    }

    throw new BogdError("bpay-error", null, "unknown error");
  }
  return json;
};

const createInvoice = async (
  accessToken: string,
  userId: string,
  bills: Bill[]
) => {
  const resp = await fetch(`${HOST}/payment/api/v1/invoice/create` as string, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      userId,
    },
    body: JSON.stringify({ billIds: bills.map((b) => b.id) }),
  });

  if (!resp.ok || resp.status != 200) {
    throw new BogdError("bpay-error", null, "response error");
  }

  const json = await resp.json();

  if (!json?.responseCode) {
    if (json?.responseMsg) {
      throw new BogdError("bpay-error", null, json.responseMsg);
    }

    throw new BogdError("bpay-error", null, "unknown error");
  }
  return json;
};

const createQpayInvoice = async (
  accessToken: string,
  userId: string,
  invoiceId: number,
  isOrg: boolean = false,
  vatInfo: string = ""
) => {
  // console.log("create qpay invoice: ", {
  //   invoiceId,
  //   isOrg,
  //   vatInfo,
  // });

  const resp = await fetch(
    `${HOST}/payment/api/v1/invoice/transaction/create` as string,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        userId,
      },
      body: JSON.stringify({
        invoiceId,
        isOrg,
        vatInfo,
      }),
    }
  );

  if (!resp.ok || resp.status != 200) {
    throw new BogdError("bpay-error", null, "response error");
  }

  const json = await resp.json();

  if (!json?.responseCode) {
    if (json?.responseMsg) {
      throw new BogdError("bpay-error", null, json.responseMsg);
    }

    throw new BogdError("bpay-error", null, "unknown error");
  }
  return json;
};

export type Aimag = {
  id: number;
  name: string;
};

const Api = {
  login,
  checkUser,
  loginUser,
  registerUser,
  createBillGroup,
  fetchBillGroups,
  fetchBills,
  addBill,
  createInvoice,
  createQpayInvoice,

  fetchAimagHot,
  fetchSoumDuureg,
  fetchKhorooBag,
  fetchBair,
  searchByAddress,
  fetchBillsForCid,
};

export default Api;
