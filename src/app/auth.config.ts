import type { NextAuthConfig } from 'next-auth';

import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { login, loginNewDevice } from '@/data/api';
import { ErrorCode, BogdError } from '@/utils';

import { cookies, headers } from 'next/headers';

export const authOptions: NextAuthOptions = {
  pages: {
    signIn: '/login',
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
        console.log(credentials);

        const { vid, saveDevice, ...restCredentials } = credentials;


        let authResponse = await loginNewDevice({ v_id: vid, saveDevice });

        if (!authResponse.success) {
          console.debug('authResponse', authResponse);
          throw BogdError.ErrorJson(ErrorCode.RemoteError, authResponse.message);
        }

        const { data } = authResponse;
        // if (data.is_new_device) {
        //   throw BogdError.ErrorJson(ErrorCode.UnknownDevice, authResponse.message, { user: data.user });
        // }
        const { firstname, lastname, email, mobile } = data.user;
        const user = {
          name: `${firstname} ${lastname}`,
          email,
          mobile,
          roles: ['ROLE_ALL', 'ROLE_USER'],
          accountRoles: {
            '8000021900': ['ROLE_ADMIN', 'ROLE_MERCHANT', 'ROLE_CORPORATE', 'ROLE_USER']
          },
          remoteAccessToken: data.access_token
        };
        return user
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

        const uuid = cookies().get('uuid')?.value;


        let authResponse = await login({ username, password, uuid, userAgent: headers().get('User-Agent') });

        if (!authResponse.success) {
          throw BogdError.ErrorJson(ErrorCode.RemoteError, authResponse.message);
        }

        const { data } = authResponse;
        // if (data.is_new_device) {
        //   throw BogdError.ErrorJson(ErrorCode.UnknownDevice, authResponse.message, { user: data.user });
        // }
        const { firstname, lastname, email, mobile } = data.user;
        const user = {
          name: `${firstname} ${lastname}`,
          email,
          mobile,
          roles: ['ROLE_ALL', 'ROLE_USER'],
          accountRoles: {
            '8000021900': ['ROLE_ADMIN', 'ROLE_MERCHANT', 'ROLE_CORPORATE', 'ROLE_USER']
          },
          remoteAccessToken: data.access_token
        };

        // console.log('authorize user: ', user);

        return user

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
      return session
    }
    // async signIn({ user }) {
    //   console.log('signIn', user);
    //   return !!user.email;
    // },
  },
};