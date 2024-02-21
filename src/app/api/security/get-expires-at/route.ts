import { getSessionExpiresAt } from "@/actions/security";

export const dynamic = 'force-dynamic' // defaults to auto
export async function GET(request: Request) {
  return Response.json(await getSessionExpiresAt());
}