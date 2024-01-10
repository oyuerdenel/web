//https://next-auth.js.org/configuration/initialization#route-handlers-app
import NextAuth from "next-auth"
import { authConfig } from "@/app/auth.config";

const handler = NextAuth(authConfig);

export { handler as GET, handler as POST }