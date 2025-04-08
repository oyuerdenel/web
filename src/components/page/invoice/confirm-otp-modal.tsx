"use client";
import { HiOutlineArrowRight, HiOutlineArrowLeft } from "react-icons/hi2";
import { ApproveTransactionResponse } from "@/actions/transfer";
import { Input, Button, SubmitButton } from "@/components/atom";
import { BogdResponse } from "@/types";
import { useTranslations } from "next-intl";
import {
  Image,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Spinner,
} from "@heroui/react";
import { ReactNode, useCallback, useEffect, useState } from "react";
import Alert from "@/components/molecules/alert";
import { requestOtp } from "@/actions/security";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";
import { useCookies } from "react-cookie";

export default function ConfirmOtpModal({
  onClose = () => { },
  onSubmit = (password: string, otp?: string) => { },
  onSuccess = (message, transId) => { },
  children = null,
  sending = false,
  isOpen = false,
  header,
  amount = 0,
  ...props
}: {
  children?: ReactNode;
  isOpen: boolean;
  onClose: Function;
  amount?: number;
  header?: ReactNode;
  onSuccess?: (message: string, transId?: number) => void;
  sending?: boolean;
  onSubmit?: (password: string, otp?: string) => void;
}) {
  const t = useTranslations("transfer");
  const [cookies] = useCookies(["isCorporate", "roles"]);

  const [errorMessage, setErrorMessage] = useState("" as string | undefined);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [otpMessage, setOtpMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      requestOtp(amount)
        .then((rsp) => {
          return Promise.resolve(processResponse(rsp));
        })
        .then((resp: { message: string }) => {
          setOtpMessage(resp.message);
        })
        .catch((e) => {
          setOtpMessage("");
          if (e instanceof Error) {
            setErrorMessage(e.message);
            toast.error(e.message);
          } else if (!!e) {
            setErrorMessage(e as string);
            toast.error(e as string);
          }
        })
        .finally(() => {
          setLoading(false);
        });

    } else {
      reset();
    }

  }, [isOpen])

  const reset = () => {
    setOtpMessage("");
    setOtp("");
    setPassword("");
    setLoading(false);
    setErrorMessage("");
  }

  const handleModalClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = useCallback(() => {
    onSubmit(password, otp);
  }, [otp, password]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleModalClose}
      backdrop="blur"
      size="xl"
      {...props}
    >
      <ModalContent className="bg-background">
        <ModalHeader>{header}</ModalHeader>
        <ModalBody>
          {children}
          <Section>
            <SectionHeader>{t("confirm")}</SectionHeader>
            {loading && <Spinner />}
            {!loading && !!otpMessage && (
              <Alert title={t("note").toUpperCase()}>{otpMessage}</Alert>
            )}
            {!loading && !!otpMessage && !cookies?.isCorporate && (
              <Input
                isRequired
                name="otp"
                label={t("otp")}
                labelPlacement="outside"
                placeholder="000000"
                value={otp}
                onValueChange={(value) => {
                  setOtp(value);
                }}
              />
            )}
            <Input
              isDisabled={loading}
              isRequired
              aria-label="password"
              variant="bordered"
              color="primary"
              type="password"
              name="password"
              label={
                otpMessage && cookies?.isCorporate ? t("otp") : t("transfer-password")
              }
              value={otpMessage && cookies?.isCorporate ? otp : password}
              onValueChange={(value) => {
                if (otpMessage && cookies?.isCorporate) {
                  setOtp(value);
                } else {
                  setPassword(value);
                }
              }}
            />
          </Section>
          {!!errorMessage && (
            <span className="text-warning">{errorMessage}</span>
          )}
        </ModalBody>
        <ModalFooter>
          <Button
            isDisabled={loading}
            onPress={handleModalClose}
            startContent={<HiOutlineArrowLeft className="text-[1.5em]" />}
            className="flex-1"
          >
            {t("change")}
          </Button>
          <SubmitButton
            isDisabled={loading || sending || (!password && !otp)}
            onPress={handleSubmit}
            color="primary"
            endContent={<HiOutlineArrowRight className="text-[1.5em]" />}
            className="flex-1"
            isLoading={loading || sending}
          >
            {t("confirm")}
          </SubmitButton>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export function SectionHeader({ children }: { children: ReactNode }) {
  return <span className="font-semibold uppercase">{children}</span>;
}

export function Section({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-sm">{children}</div>;
}
