'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import AuthRequiredModal from '@/components/modal/auth-required';
import { useDisclosure } from '@nextui-org/react';
import { getData } from '@/utils';
import { usePathname } from 'next/navigation';

export const AuthContext = createContext(undefined);
// export const AppConsumer = AuthContext.Consumer;

export const AuthProvider = ({ children }: { children?: React.ReactNode }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [callbackUrl, setCallbackUrl] = useState(null);
  const [countdownDate, setCountdownDate] = useState();
  const pathname = usePathname();

  useEffect(() => {
    const url = `${pathname}`
    console.log('auth pathname: ',url);
    refreshTokenTimer();
  }, [pathname])

  const refreshTokenTimer = () => {
    getData('/api/security/get-expires-at')
      .then(timestamp => {
        console.log('timestamp: ', timestamp)
        setCountdownDate(timestamp * 1000)
      });
  }

  useEffect(() => {
    console.log('Auth useEffect');
    if (!countdownDate) {
      refreshTokenTimer();
    }
  })
  return (
    <AuthContext.Provider value={{
      countdownDate,
      setCountdownDate,
      refreshTokenTimer,
      isAuthRequiredModalOpen: isOpen,
      onOpenAuthRequiredModal: (callbackUrl: string | null | undefined = null) => {
        setCallbackUrl(callbackUrl);
        onOpen();
      }, onCloseAuthRequiredModal: onClose
    }}>
      <AuthRequiredModal isOpen={isOpen} onOpen={onOpen} onClose={onClose} callbackUrl={callbackUrl} />
      {children}
    </AuthContext.Provider>);
}

export const useAuth: () => { refreshTokenTimer: Function, countdownDate: number, setCountdownDate: Function, isAuthRequiredModalOpen: boolean, onOpenAuthRequiredModal: Function } = () => useContext(AuthContext);