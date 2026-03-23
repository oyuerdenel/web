import { UUID_COOKIE_NAME } from "@/global";
import { NextRequest, NextResponse } from "next/server";
import { PipelineMutationFunc } from "./pipeline-func";

/**
 * Unique browser болгох болон таних үйлдэл
 *
 * security дээр 2FA-гүй хадгалагдах device таних тэмдэг
 *
 * @param req NextRequest
 * @param executionChain Array<Function>
 * @returns
 */
export default async function prepareUuid(
  req: NextRequest,
  executionChain: Array<PipelineMutationFunc>,
) {
  if (!req.cookies.has(UUID_COOKIE_NAME)) {
    const uuid = await crypto.randomUUID();
    executionChain.push((response: NextResponse) => {
      response.cookies.set(UUID_COOKIE_NAME, uuid, {
        expires: Date.now() + 10 * 365 * 24 * 60 * 60 * 1000,
        sameSite: "strict",
        secure: process.env.NEXTAUTH_URL?.startsWith("https://") ?? false,
      });
    });
  }
}
