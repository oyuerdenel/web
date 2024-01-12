import type { NextAuthConfig } from 'next-auth';
import CredentialsProvider from "next-auth/providers/credentials";
import { PATH } from '@/data/api';
import { encodeFormBody } from '@/utils';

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
      async authorize(credentials) {
        console.log('credentials', credentials)
        const { username, password, ...restCredentials } = credentials;

        const postdata = { username, password, ipaddress: '' };
        postdata.ipaddress = 'test';

        let authResponse = null;
        // try {
        authResponse = await fetch(process.env.API_HOST + PATH.LOGIN, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: encodeFormBody(postdata),
        })
        // } catch (e) {
        //   if (e instanceof TypeError) {
        //     console.log('fetch error', (e as TypeError).message);
        //   }

        // }

        console.log('authResponse', authResponse);
        if (!authResponse.ok) {
          return null
        }

        const resp = await authResponse.json();
        const { firstname, lastname, email } = resp.data.user;
        const user = {
          name: `${firstname} ${lastname}`,
          email: email,
          roles: ['ROLE_ALL', 'ROLE_USER'],
          accountRoles: {
            '8000021900': ['ROLE_ADMIN', 'ROLE_MERCHANT', 'ROLE_CORPORATE', 'ROLE_USER']
          }
        };

        console.log('authorize user: ', user);

        return user
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      console.log(`jwt({token, user)}: `, token, user);
      if (user) {
        token.roles = user.roles
        token.accountRoles = user.accountRoles
      }
      return token;
    },
    session({ session, token }) {
      session.user.roles = token.roles
      session.user.accountRoles = token.accountRoles
      return session
    }
    // async signIn({ user }) {
    //   console.log('signIn', user);
    //   return !!user.email;
    // },
  },
} satisfies NextAuthConfig;