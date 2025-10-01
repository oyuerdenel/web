import { Session } from "next-auth";

export function isCorporateSession(session?: Session | null): boolean {
  return !!session && session?.roles.indexOf("CORPORATE") > -1;
}
export function canVerify(session?: Session | null): boolean {
  return !!session && session?.roles.indexOf("TRANSFER") > -1;
}