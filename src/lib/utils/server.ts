import { Session } from "next-auth";

export function isCorporate(session?: Session | null): boolean {
  return !!session && session?.roles.indexOf("CORPORATE") > -1;
}
