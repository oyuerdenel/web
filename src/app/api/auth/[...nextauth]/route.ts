//https://next-auth.js.org/configuration/initialization#route-handlers-app
import NextAuth from "next-auth"
import type { NextApiRequest, NextApiResponse } from "next"
import { authOptions } from "@/app/auth.config";

async function auth(req: NextApiRequest, res: NextApiResponse) {
  return await NextAuth(req, res, authOptions)
}

// const handler = NextAuth(authOptions)

export { auth as GET, auth as POST }