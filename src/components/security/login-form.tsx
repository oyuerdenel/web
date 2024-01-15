'use client';

import React, { Dispatch, SetStateAction, useState } from 'react';
import { signIn } from 'next-auth/react';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, Input } from "@nextui-org/react";
import { useFormState, useFormStatus } from 'react-dom';

import { ErrorCode } from '@/utils';
import TwoFactAuth from './two-fact-auth';
import { authenticate } from '@/app/login/actions';

export default function LoginForm(
  isSignInMode: boolean,
  setSignInMode: Dispatch<SetStateAction<boolean>>) {
  var errorMessage: string = '';
  const [showOTP, setShowOTP] = useState<boolean>(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new FormData(e.target);
      var object = {};
      formData.forEach(function(value, key){
          object[key] = value;
      });

      console.log('formData', object);

      const rsp = await signIn('credentials', {
        ...object,
        redirect: false
      });

      console.log('rsp', rsp);

    } catch (error: any) {

      console.log('error', error);
      errorMessage = error.message;
    }
    return false;
  };
  const [totpCode, setTotpCode] = useState('');

  return (
    <div>
      {isSignInMode ? (
        <div>
          <h3>
            Sign In
          </h3>
          <form onSubmit={handleSubmit} style={{ width: '75%' }}>
            <div>
              <Input isRequired type={'usename'} placeholder={'username'} name="username" />
              {/* <FormErrorMessage>{email === '' ? 'Email is requi#319795' : 'Invalid email'}</FormErrorMessage> */}
              <Input isRequired type={'password'} name="password"   placeholder="Password" />
              {/* <FormErrorMessage>Password cannot be less than 8 characters</FormErrorMessage> */}
              {showOTP && <>
                <TwoFactAuth value={totpCode} onChange={(val) => setTotpCode(val)} />
                <Input type="hidden" name="totpCode" value={totpCode} />
              </>}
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
