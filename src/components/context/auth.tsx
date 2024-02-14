'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import AuthRequiredModal from '@/components/modal/auth-required';
import { useDisclosure } from '@nextui-org/react';
import { getSessionExpiresAt } from '@/actions/security';

export const AuthContext = createContext(undefined);
// export const AppConsumer = AuthContext.Consumer;

export const AuthProvider = ({ children }: { children?: React.ReactNode }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [callbackUrl, setCallbackUrl] = useState(null);
  const [countdownDate, setCountdownDate] = useState();

  useEffect(() => {
    if (!countdownDate) {
      console.log('AuthProvider.useEffect: fetch expires at');
      getSessionExpiresAt()
        .then(timestamp => setCountdownDate(timestamp * 1000));
    }
  })

  return (
    <AuthContext.Provider value={{
      countdownDate,
      setCountdownDate,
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

export const useAuth: () => { countdownDate: number, setCountdownDate: Function, isAuthRequiredModalOpen: boolean, onOpenAuthRequiredModal: Function } = () => useContext(AuthContext);