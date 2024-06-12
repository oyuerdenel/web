"use server";

import Api from "@/lib/bpay";
import { cookies } from "next/headers";

export async function login() {
  const { accessToken, refreshToken } = await Api.login();
  console.log("accessToken, refreshToken", accessToken, refreshToken);
  cookies().set("bpay-access-token", accessToken);
  cookies().set("bpay-refresh-token", refreshToken);

  return "bpay login";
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
    throw Error("no access token");
  }
  return await Api.fetchSoumDuureg(accessToken, aimagId);
}

export async function fetchKhoroos(aimagId: number, soumId: number) {
  const accessToken = cookies().get("bpay-access-token")?.value;
  if (!accessToken) {
    throw Error("no access token");
  }
  return await Api.fetchKhorooBag(accessToken, aimagId, soumId);
}
