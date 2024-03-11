'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation'

import Link from 'next/link';
import { Button, Input } from "@nextui-org/react";

import { getSessionExpiresAt, getClientSession } from '@/actions/security';
import ConfirmationChannelChoiceForm from './choice-form';
import ConfirmCodeForm from './confirm-code-form';
import { useAuth } from '@/components/context/auth';
import { useTranslations } from 'next-intl';

export default function LoginForm({ searchParams }) {
  const t = useTranslations('security');
  var errorMessage: string = '';
  var router = useRouter();
  var { setCountdownDate } = useAuth();

  const [show2FA, setShow2FA] = useState(null);
  const [vId, setVId] = useState('');
  const handleConfirmCodeSuccess = async (rememberThisDevice?: boolean) => {
    const rsp = await signIn('2fa_credentials', {
      vid: vId,
      saveDevice: rememberThisDevice,
      redirect: false
    });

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
      return false;
    }

    const exp = await getSessionExpiresAt();
    setCountdownDate(exp * 1000);
    if (Object.prototype.hasOwnProperty.call(searchParams, 'callbackUrl')) {
      router.replace(searchParams.callbackUrl)
    } else {
      router.replace('/');
    }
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
        return false;
      }

    } catch (error: any) {

      console.log('error', error);
      errorMessage = error.message;
    }

    /**
     * combine these 3 into 1
     */
    const clientSession = await getClientSession();
    const { user, roles, exp } = clientSession;
    console.log('searchParams', searchParams);
    if(roles.indexOf('ROLE_RESET_PWD') > -1)
      router.push('/reset-password')
    if (roles.indexOf('ROLE_NEW_DEVICE') > -1)
      setShow2FA(user);
    else {
      setCountdownDate(exp * 1000);
      if (Object.prototype.hasOwnProperty.call(searchParams, 'callbackUrl')) {
        router.replace(searchParams.callbackUrl)
      } else {
        router.replace('/accounts');
      }
    }
    return false;
  };

  return (
    <div>
      <div>
        <h3>
          {t('login')}
        </h3>
        <form onSubmit={handleSubmit} style={{ width: '75%' }}>
          <div>
            <Input isRequired type="text" placeholder={t('username')} name="username" />
            {/* <FormErrorMessage>{email === '' ? 'Email is requi#319795' : 'Invalid email'}</FormErrorMessage> */}
            <Input isRequired type={'password'} placeholder={t('password')} name="password" />
          </div>
          <div>
            <Button color={'secondary'}>
              <Link href="forgot-password">{t('forgot-password')}</Link>
            </Button>
          </div>
          <div>
            <Button
              type="submit"
              color={'primary'}
            >
              {t('login')}
            </Button>
          </div>
        </form>
      </div>
      <ConfirmationChannelChoiceForm onSuccess={(resp => { setVId(resp.v_id) })} userData={show2FA} />
      <ConfirmCodeForm vId={vId} onSuccess={handleConfirmCodeSuccess} />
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
