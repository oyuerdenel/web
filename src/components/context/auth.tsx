"use client";

import { createContext, useContext, useEffect, useState } from "react";
import AuthRequiredModal from "@/components/modal/auth-required";
import { useDisclosure } from "@nextui-org/react";
import { getSessionExpiresAt, refreshToken } from "@/actions/security";
import { useRouter } from "next/navigation";

type AuthContextValue = {
  refreshTokenTimer: Function;
  countdownDate: number;
  setCountdownDate: Function;
  isAuthRequiredModalOpen: boolean;
  onOpenAuthRequiredModal: (callbackUrl?: string) => void;
  onCloseAuthRequiredModal: () => void;
};

export const AuthContext = createContext<AuthContextValue>({
  refreshTokenTimer: () => {},
  countdownDate: 0,
  setCountdownDate: () => {},
  isAuthRequiredModalOpen: false,
  onOpenAuthRequiredModal: (callbackUrl?: string) => {},
  onCloseAuthRequiredModal: () => {},
});
// export const AppConsumer = AuthContext.Consumer;

export const AuthProvider = ({ children }: { children?: React.ReactNode }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [countdownDate, setCountdownDate] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const exp = getSessionExpiresAt().then((exp) => {
      setCountdownDate(exp * 1000);
    });
    // eslint-disable-next-line
  }, []);

  const refreshTokenTimer = () => {
    refreshToken().then((timestamp) => {
      setCountdownDate(timestamp * 1000);
    });
  };

  return (
    <AuthContext.Provider
      value={{
        countdownDate,
        setCountdownDate,
        refreshTokenTimer,
        isAuthRequiredModalOpen: isOpen,
        onOpenAuthRequiredModal: (
          callbackUrl: string | null | undefined = null
        ) => {
          onOpen();
          router.push(
            "/login" + (!!callbackUrl ? `?callbackUrl=${callbackUrl}` : "")
          );
        },
        onCloseAuthRequiredModal: onClose,
      }}
    >
      <AuthRequiredModal
        isOpen={isOpen}
        onOpen={onOpen}
        onClose={onClose}
      />
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth: () => AuthContextValue = () =>
  useContext(AuthContext) as unknown as AuthContextValue;
