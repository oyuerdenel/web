'use client';

import React, { Dispatch, SetStateAction, useState } from 'react';
import { signIn } from 'next-auth/react';

import Link from 'next/link';
import { Button, Input } from "@nextui-org/react";

import { getUser } from '@/app/login/actions';
import ConfirmationChannelChoiceForm from './choice-form';
import ConfirmCodeForm from './confirm-code-form';

export default function LoginForm(
  isSignInMode: boolean,
  setSignInMode: Dispatch<SetStateAction<boolean>>) {
  var errorMessage: string = '';

  const [show2FA, setShow2FA] = useState(null);
  const [vId, setVId] = useState('');
  const handleConfirmCodeSuccess = async (rememberThisDevice: string | number) => {
    const rsp = await signIn('2fa_credentials', {
      vid: vId,
      saveDevice: rememberThisDevice,
      redirect: false
    });

    console.log('2fa_credentials rsp: ', rsp);
  }
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new FormData(e.target as HTMLFormElement);
      var object = {};
      formData.forEach(function (value, key) {
        object[key] = value;
      });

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
          } else {
            console.log('unknown error: ', e);
          }
        }
      }

    } catch (error: any) {

      console.log('error', error);
      errorMessage = error.message;
    }

    const user = await getUser();
    setShow2FA(user);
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
      <ConfirmationChannelChoiceForm onSuccess={(resp => {  setVId(resp.v_id) })} userData={show2FA} />
      <ConfirmCodeForm vId={vId} onSuccess={handleConfirmCodeSuccess}/>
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
