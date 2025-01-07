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
} from "@nextui-org/react";
import { ReactNode, useCallback, useEffect, useState } from "react";
import Alert from "@/components/molecules/alert";

const initialState: BogdResponse<ApproveTransactionResponse> = {
  error: null,
  data: null,
};

export default function ConfirmOtp({
  visible = false,
  onClose = () => {},
  onSubmit = (otp: string) => {},
  otpMessage,
  isCorporate = true,
  onSuccess = (message, transId) => {},
  data = null,
  children = null,
  loading = true,
  ...props
}: {
  children?: ReactNode;
  visible: boolean;
  onClose: Function;
  otpMessage?: string;
  isCorporate?: boolean;
  onSuccess?: (message: string, transId?: number) => void;
  data?: any;
  loading?: boolean;
  onSubmit?: (otp: string) => void;
}) {
  const t = useTranslations("transfer");

  const [errorMessage, setErrorMessage] = useState("" as string | undefined);
  const [otp, setOtp] = useState("");

  const handleModalClose = () => {
    onClose();
  };

  const handleSubmit = useCallback(() => {
    onSubmit(otp);
  }, [otp]);

  return (
    <Modal
      isOpen={visible}
      onClose={handleModalClose}
      backdrop="blur"
      size="xl"
    >
      <ModalContent className="bg-background">
        <ModalHeader></ModalHeader>
        <ModalBody>
          {children}
          <Section>
            <SectionHeader>{t("confirm")}</SectionHeader>
            {loading && <Spinner />}
            {!!otpMessage && (
              <Alert title={t("note").toUpperCase()}>{otpMessage}</Alert>
            )}
            {!!otpMessage && !isCorporate && (
              <Input
                isRequired
                name="otp"
                label={t("otp")}
                labelPlacement="outside"
                placeholder="000000"
              />
            )}
            <Input
              isRequired
              aria-label="OTP"
              variant="bordered"
              color="primary"
              type="password"
              name="password"
              label={
                otpMessage && isCorporate ? t("otp") : t("transfer-password")
              }
              value={otp}
              onValueChange={(value) => {
                setOtp(value);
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
            isDisabled={loading || !otp}
            onPress={handleSubmit}
            color="primary"
            endContent={<HiOutlineArrowRight className="text-[1.5em]" />}
            className="flex-1"
            isLoading={loading}
          >
            {t("confirm")}
          </SubmitButton>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

function SectionHeader({ children }: { children: ReactNode }) {
  return <span className="font-semibold uppercase">{children}</span>;
}

function Section({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-sm">{children}</div>;
}
