'use client';

import React, { Dispatch, SetStateAction, useState } from 'react';
import { useSession, signIn } from 'next-auth/react';

import Link from 'next/link';
import { Button, Input } from "@nextui-org/react";

import { ErrorCode } from '@/utils';
import TwoFactAuth from './two-fact-auth';
import ConfirmationChannelChoiceForm from './choice-form';
import ConfirmCodeForm from './confirm-code-form';

export default function LoginForm(
  isSignInMode: boolean,
  setSignInMode: Dispatch<SetStateAction<boolean>>) {
  var errorMessage: string = '';

  const { data: session } = useSession();
  const [show2FA, setShow2FA] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new FormData(e.target as HTMLFormElement);
      var object = {};
      formData.forEach(function (value, key) {
        object[key] = value;
      });

      console.log('formData', object);

      const rsp = await signIn('credentials', {
        ...object,
        redirect: false
      });

      console.log('rsp', rsp);

      if (!rsp.ok) {
        const { error } = rsp;
        try {
          const jsonError = JSON.parse(error);
          // @TODO in any other case
          console.log('jsonError: ', jsonError);

        } catch (e) {
          if (e instanceof SyntaxError) {
            // @TODO in case not json error
            console.log('json parse: ', error);
          }

          console.log('unknown error: ', e);
        }
      }

    } catch (error: any) {

      console.log('error', error);
      errorMessage = error.message;
    }

    console.log('session', session);
    setShow2FA(session ? session.user : null);
    return false;
  };

  return (
    <div>
      {isSignInMode ? (
        <div>
          <h3>
            Sign In
          </h3>
          <form onSubmit={handleSubmit} style={{ width: '75%' }}>
            <div>
              <Input isRequired type="text" placeholder={'username'} name="username" />
              {/* <FormErrorMessage>{email === '' ? 'Email is requi#319795' : 'Invalid email'}</FormErrorMessage> */}
              <Input isRequired type={'password'} name="password" placeholder="Password" />
            </div>
            <div>
              <Button color={'secondary'}>
                <Link href="reset-password">Forgot Password?</Link>
              </Button>
            </div>
            <div>
              <Button
                type="submit"
                color={'primary'}
              >
                SIGN IN
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div>
          <h3>
            Welcome Back!
          </h3>
          <span>
            To continue your journey with us, please login
          </span>
          <Button
            variant="bordered"
            color={'primary'}
            onClick={() => setSignInMode(true)}
          >
            SIGN IN
          </Button>
        </div>
      )}
      <ConfirmationChannelChoiceForm userData={show2FA} />
      <ConfirmCodeForm />
      {!!errorMessage && <div
        className="flex h-8 items-end space-x-1"
        aria-live="polite"
        aria-atomic="true"
      >
        !
        <p className="text-sm text-red-500">{errorMessage}</p>
      </div>}
    </div>
  );
}
