"use server";

import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";
import { any } from "zod";
import { errorResponse } from "@/lib/utils";
import { register } from "@/actions/public";
import { fetchRecentStatements } from "@/actions/statement";
import { fetchAccounts } from "@/actions/account";
import { refreshToken } from "@/actions/security";

export type BogdRequest = {
  action: string;
  data?: object;
  args: Parameters<typeof any>;
};

const actionsMap: Record<string, (...args: any[]) => Promise<any> | any> = {
  fetchAccounts,
  register,
  fetchRecentStatements,
  refreshToken
};

export const POST = async (req: NextRequest) => {
  const token = await getToken({ req });

  // console.log("B-API request, token:", token);

  const bogdReq: BogdRequest = await req.json();

  const fn = actionsMap[bogdReq.action];
  if (!fn) {
    return new NextResponse("Not Found", { status: 404 });
  }

  try {
    // args should be validated/typed before spreading
    const result = await fn(...(bogdReq.args as any[]));
    return NextResponse.json(result);
  } catch (err: any) {
    // console.error("action error", err);
    return NextResponse.json(errorResponse(err));
  }
};