import type { NextAuthConfig } from 'next-auth';
import CredentialsProvider from "next-auth/providers/credentials";
import { PATH } from '@/data/api';
import { encodeFormBody } from '@/utils';

export const authConfig = {
  pages: {
    // signIn: '/auth/signin',
    // signOut: '/auth/signout',
    // error: '/auth/error', // Error code passed in query string as ?error=
    // verifyRequest: '/auth/verify-request', // (used for check email message)
    // newUser: '/auth/new-user' 
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text", placeholder: "jsmith" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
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

        if (!authResponse.ok) {
          return null
        }

        const resp = await authResponse.json();
        const user = resp.data.user;

        console.log('user', user);

        return user
      }
    })
  ]
} satisfies NextAuthConfig;