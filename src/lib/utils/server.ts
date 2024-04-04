import { Session } from "next-auth";

export function isCorporate(session: Session): boolean {
  return session?.roles.indexOf("CORPORATE") > -1;
}
