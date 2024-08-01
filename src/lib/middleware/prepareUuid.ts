import { NextRequest, NextResponse } from "next/server";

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
  executionChain: Array<Function>
) {
  if (!req.cookies.has("uuid")) {
    const uuid = await crypto.randomUUID();
    executionChain.push((response: NextResponse) => {
      response.cookies.set("uuid", uuid, {
        expires: Date.now() - 10 * 365 * 24 * 60 * 60 * 1000,
      });
    });
  }
}
