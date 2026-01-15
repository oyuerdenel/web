//import type { NextAuthConfig } from 'next-auth';

import { NextAuthOptions, Session } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { UAParser } from "ua-parser-js";

/**
 * is import api.server correct here? hybrid import?
 */
import { callApi, APIS } from "@/lib/data/api.server";
import { ErrorCode, BogdError, getJwtPayload } from "@/lib/utils";

import { headers } from "next/headers";
import { ApiResponse } from "@/lib/data/types";
import { JWT } from "next-auth/jwt";
import { User } from "next-auth";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  useSecureCookies: process.env.NEXTAUTH_URL?.startsWith("https://") ?? false,
  pages: {
    signIn: "/login",
    // signOut: '/logout',
    // error: '/auth/error', // Error code passed in query string as ?error=
    // verifyRequest: '/auth/verify-request', // (used for check email message)
    // newUser: '/auth/new-user'
  },
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      id: "2fa_credentials",
      name: "TwoFaAuthProvider",
      credentials: {
        vid: {},
        saveDevice: {},
      },
      authorize: async (credentials) => {
        if (!credentials) return null;
        const vid = credentials["vid"];
        const saveDevice = credentials["saveDevice"];

        const ua = UAParser(headers().get("User-Agent") || undefined);

        const caller = async () => {
          return await callApi(APIS.LOGIN_NEW_DEVICE, {
            v_id: vid,
            add: saveDevice && saveDevice != "false" ? "true" : "false",
            os_version: `${ua.os.name} ${ua.os.version}`,
            app_version: `${ua.browser.name} ${ua.browser.version}`,
          });
        };

        return await processAuthResponse(caller);
      },
    }),
    CredentialsProvider({
      id: "corp_credentials",
      name: "CorporateLoginProvider",
      credentials: {
        username: { label: "Username", type: "text", placeholder: "username" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        if (!credentials) return null;
        const username = credentials["username"];
        const password = credentials["password"];

        const ua = UAParser(headers().get("User-Agent") || undefined);

        const caller = async () => {
          return await callApi(APIS.LOGIN_CORP, {
            username,
            password,
            os_version: `${ua.os.name} ${ua.os.version}`,
            app_version: `${ua.browser.name} ${ua.browser.version}`,
          });
        };

        return await processAuthResponse(caller);
      },
    }),
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text", placeholder: "username" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials) return null;
        const username = credentials["username"];
        const password = credentials["password"];

        const ua = UAParser(headers().get("User-Agent") || undefined);

        // console.log("authorize");
        const caller = async () => {
          return await callApi(APIS.LOGIN, {
            username,
            password,
            os_version: `${ua.os.name} ${ua.os.version}`,
            app_version: `${ua.browser.name} ${ua.browser.version}`,
          });
        };
        return await processAuthResponse(caller, password);
      },
    }),
  ],
  callbacks: {
     async jwt({ token, user, trigger, session }: { token: JWT; user: User, trigger?: string; session?: Session }) {
      // console.log(`jwt({token, user)}: `, token, user);
      if (user) {
        token.id = user.id;
        token.roles = user.roles;
        token.accountRoles = user.accountRoles;
        token.remoteAccessToken = user.remoteAccessToken;
        token.remoteRefreshToken = user.remoteRefreshToken;
        token.mobile = user.mobile;
        token.companyName = user.companyName;
        token.regNo = user.regNo;
        if (user.otp) {
          token.otp = user.otp;
        }
        token.txpwd_method = user.txpwd_method;
      }

        if (trigger === "update" && session?.txpwd_method) {
      token.txpwd_method = session.txpwd_method;
    }

      return token;
    },
    async session({ session, token }: { session: Session; token: JWT }) {
      // console.log('session(session, token) \n', session, token);
      session.user.id = token.id as string;
      session.user.mobile = token.mobile as string;
      session.user.companyName = token.companyName as string;
      session.user.regNo = token.regNo as string;
      session.roles = token.roles as string[];
      session.accountRoles = token.accountRoles as { [key: string]: string[] };
      session.remoteAccessToken = token.remoteAccessToken as string;
      session.remoteRefreshToken = token.remoteRefreshToken as string;
      session.txpwd_method = token.txpwd_method as string;
      if (token.otp) {
        session.otp = token.otp as string;
      }
      return session;
    },
    // async signIn({ user }) {
    //   console.log('signIn', user);
    //   return !!user.email;
    // },
  },
};

async function processAuthResponse(
  callFunction: () => Promise<ApiResponse<any>>,
  password?: string
) {
  let authResponse: ApiResponse<any> | null = null;
  try {
    authResponse = await callFunction();
    console.log("authResponse: ", authResponse);
    console.log("authResponse: ", authResponse.data);
  } catch (e) {
    if (e instanceof BogdError) {
      throw BogdError.ErrorJson(e.code, e.message);
    } else if (e instanceof Error) {
      throw BogdError.ErrorJson(
        ErrorCode.FetchError,
        "Сэрвэртэй холбогдоход алдаа гарлаа [Error: " + e.message + "]"
      );
    } else {
      throw BogdError.ErrorJson(
        ErrorCode.UnknownError,
        "Сэрвэртэй холбогдоход алдаа гарлаа [" + (e as string) + "]"
      );
    }
  }

  if (!authResponse?.success) {
    throw BogdError.ErrorJson(
      ErrorCode.RemoteError,
      (authResponse?.message as string) || "unknown error"
    );
  }

  const { data } = authResponse;
  // if (data.is_new_device) {
  //   throw BogdError.ErrorJson(ErrorCode.UnknownDevice, authResponse.message, { user: data.user });
  // }
  const { firstname, lastname, email, mobile, regno } = data.user;
  var payload = getJwtPayload(data.access_token);
  // console.log("payload: ", payload);
  const user: User = {
    id: payload.sub,
    name: `${firstname} ${lastname}`,
    email,
    mobile,
    roles: payload.scopes,
    companyName: data.company_name,
    regNo: regno,
    accountRoles: {
      "8000021900": [
        "ROLE_ADMIN",
        "ROLE_MERCHANT",
        "ROLE_CORPORATE",
        "ROLE_USER",
      ],
    },
    remoteAccessToken: data.access_token,
    remoteRefreshToken: data.refresh_token,
    txpwd_method: data.txpwd_method,
  };

  if (payload.scopes.indexOf("ROLE_RESET_PWD") > -1) {
    user.otp = password;
  }

  return user;
}
