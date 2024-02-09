'use client';

import { createContext, useContext, useState } from 'react';
import AuthRequiredModal from '@/components/modal/auth-required';
import { useDisclosure } from '@nextui-org/react';

export const AuthContext = createContext(undefined);
// export const AppConsumer = AuthContext.Consumer;

export const AuthProvider = ({ children }: { children?: React.ReactNode }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <AuthContext.Provider value={{ isAuthRequiredModalOpen: onOpen, onOpenAuthRequiredModal: onOpen, onCloseAuthRequiredModal: onClose }}>
      <AuthRequiredModal isOpen={isOpen} onOpen={onOpen} onClose={onClose}  />
      {children}
    </AuthContext.Provider>);
}

export const useAuth = () => useContext(AuthContext);