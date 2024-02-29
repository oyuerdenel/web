import { NextRequest, NextResponse } from 'next/server';

/**
 * Unique browser болгох болон таних үйлдэл
 *
 * security дээр 2FA-гүй хадгалагдах device таних тэмдэг
 *
 * @param req NextRequest
 * @param executionChain Array<Function>
 * @returns
 */
export default async function prepareUuid(req: NextRequest, executionChain: Array<Function>) {
  var uuid = '';
  if (!req.cookies.has('uuid')) {
    uuid = await crypto.randomUUID();
    executionChain.push((response: NextResponse) => {
      response.cookies.set('uuid', uuid);
    })
  } else {
    uuid = req.cookies.get('uuid')?.value as string;
  }

  return uuid;
}