//import type { NextAuthConfig } from 'next-auth';

import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { UAParser } from "ua-parser-js";

import { postApi, APIS } from '@/data/api';
import { ErrorCode, BogdError, getJwtPayload } from '@/utils';

import { headers } from 'next/headers';

export const authOptions: NextAuthOptions = {
  pages: {
    signIn: '/mn/login',
    // signOut: '/logout',
    // error: '/auth/error', // Error code passed in query string as ?error=
    // verifyRequest: '/auth/verify-request', // (used for check email message)
    // newUser: '/auth/new-user'
  },
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      id: '2fa_credentials',
      name: "TwoFaAuthProvider",
      credentials: {
        vid: {},
        saveDevice: {}
      },
      authorize: async (credentials) => {
        const { vid, saveDevice, ...restCredentials } = credentials;

        const ua = UAParser(headers().get('User-Agent'));

        let authResponse = await postApi(APIS.LOGIN_NEW_DEVICE, {
          v_id: vid,
          add: saveDevice && saveDevice != 'false' ? 'true' : 'false',
          os_version: `${ua.os.name} ${ua.os.version}`,
          app_version: `${ua.browser.name} ${ua.browser.version}`
        });

        return processAuthResponse(authResponse);
      }
    }),
    CredentialsProvider({
      id: 'credentials',
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text", placeholder: "username" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        // console.log('credentials', credentials)
        const { username, password, ...restCredentials } = credentials;

        const ua = UAParser(headers().get('User-Agent'));

        let authResponse = await postApi(APIS.LOGIN, {
          username,
          password,
          os_version: `${ua.os.name} ${ua.os.version}`,
          app_version: `${ua.browser.name} ${ua.browser.version}`
        });

        return processAuthResponse(authResponse);
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      // console.log(`jwt({token, user)}: `, token, user);
      if (user) {
        token.roles = user.roles;
        token.accountRoles = user.accountRoles;
        token.remoteAccessToken = user.remoteAccessToken;
        token.remoteRefreshToken = user.remoteRefreshToken;
        token.mobile = user.mobile;
      }
      return token;
    },
    async session({ session, token }) {
      // console.log('session(session, token) \n', session, token);
      session.user.mobile = token.mobile;
      session.roles = token.roles;
      session.accountRoles = token.accountRoles;
      session.remoteAccessToken = token.remoteAccessToken;
      session.remoteRefreshToken = token.remoteRefreshToken;
      return session
    }
    // async signIn({ user }) {
    //   console.log('signIn', user);
    //   return !!user.email;
    // },
  },
};

function processAuthResponse(authResponse: object) {

  console.log('authResponse: ', authResponse);
  if (!authResponse.success) {
    throw BogdError.ErrorJson(ErrorCode.RemoteError, authResponse.message);
  }

  const { data } = authResponse;
  // if (data.is_new_device) {
  //   throw BogdError.ErrorJson(ErrorCode.UnknownDevice, authResponse.message, { user: data.user });
  // }
  const { firstname, lastname, email, mobile } = data.user;
  var payload = getJwtPayload(data.access_token);
  const user = {
    name: `${firstname} ${lastname}`,
    email,
    mobile,
    roles: payload.scopes,
    accountRoles: {
      '8000021900': ['ROLE_ADMIN', 'ROLE_MERCHANT', 'ROLE_CORPORATE', 'ROLE_USER']
    },
    remoteAccessToken: data.access_token,
    remoteRefreshToken: data.refresh_token
  };

  return user
}