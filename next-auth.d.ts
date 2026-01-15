import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  /**
   * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface Session {
    roles: string[];
    accountRoles: { [key: string]: string[] };
    remoteRefreshToken: string | null | undefined;
    remoteAccessToken: string | null | undefined;
    user: User & DefaultSession["user"];
    otp?: string;
    txpwd_method?: string;
  }

  interface User {
    roles: string[];
    mobile: string;
    otp?: string;
    remoteAccessToken: string;
    remoteRefreshToken: string;
    companyName: string;
    regNo: string;
    txpwd_method?: string;
    accountRoles: {
      [key: string]: string[];
    };
  }
}
