import type { NextAuthConfig } from 'next-auth';
import CredentialsProvider from "next-auth/providers/credentials";
import { login, authorize } from '@/data/api';
import { ErrorCode, BogdError } from '@/utils';

export const authConfig = {
  pages: {
    signIn: '/login',
    // signOut: '/auth/signout',
    // error: '/auth/error', // Error code passed in query string as ?error=
    // verifyRequest: '/auth/verify-request', // (used for check email message)
    // newUser: '/auth/new-user'
  },
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text", placeholder: "username" },
        password: { label: "Password", type: "password" }
      },
      authorize
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      console.log(`jwt({token, user)}: `, token, user);
      if (user) {
        token.roles = user.roles;
        token.accountRoles = user.accountRoles;
        token.remoteAccessToken = user.remoteAccessToken;
      }
      return token;
    },
    session({ session, token }) {
      session.user.roles = token.roles;
      session.user.accountRoles = token.accountRoles;
      session.user.remoteAccessToken = token.remoteAccessToken;
      return session
    }
    // async signIn({ user }) {
    //   console.log('signIn', user);
    //   return !!user.email;
    // },
  },
} satisfies NextAuthConfig;