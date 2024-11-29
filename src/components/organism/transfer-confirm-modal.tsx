"use client";
import { HiOutlineArrowRight, HiOutlineArrowLeft } from "react-icons/hi2";
import { ApproveTransactionResponse } from "@/actions/transfer";
import { Input, Button, SubmitButton } from "@/components/atom";
import { useFormState } from "react-dom";
import { approveTransaction } from "@/actions/transfer";
import { BogdResponse, Transfer } from "@/types";
import { processResponse } from "@/lib/utils/client";
import { useTranslations } from "next-intl";
import {
  Image,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@nextui-org/react";
import { ReactNode, useEffect, useState } from "react";
import Alert from "@/components/molecules/alert";
import { Account } from "@/lib/data/types";

const initialState: BogdResponse<ApproveTransactionResponse> = {
  error: null,
  data: null,
};

export default function TransferConfirmModal({
  visible = false,
  onClose = () => {},
  children,
  transfer,
  otpMessage,
  isCorporate,
  amount = 0,
  fromAccount,
  title,
  onSuccess = (message, transId) => {},
  ...props
}: {
  visible: boolean;
  onClose: Function;
  fromAccount?: Account;
  children?: ReactNode;
  otpMessage?: string;
  isCorporate: boolean;
  transfer?: Transfer;
  amount?: number;
  title?: ReactNode;
  onSuccess?: (message: string, transId?: number) => void;
}) {
  const t = useTranslations("transfer");
  // const approveTransactionWithTransactionForm = approveTransaction.bind(null, transactionFormData)
  const [response, formAction] = useFormState(approveTransaction, initialState);
  const [errorMessage, setErrorMessage] = useState("" as string | undefined);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const formResponse: ApproveTransactionResponse | undefined =
      processResponse(response) as ApproveTransactionResponse | undefined;

    setLoading(false);
    if (formResponse?.success) {
      // console.log("formResponse", formResponse);
      onClose();
      onSuccess(formResponse.message, formResponse.transactionId);
    } else if (formResponse?.success === false) {
      setErrorMessage(formResponse?.message);
      // onSuccess("test", 6516513);
    }
  }, [response, onClose, onSuccess]);

  const handleModalClose = () => {
    onClose();
  };
  return (
    <Modal
      isOpen={visible}
      onClose={handleModalClose}
      backdrop="blur"
      size="xl"
    >
      <ModalContent className="bg-background">
        <form action={formAction}>
          <ModalHeader>{title}</ModalHeader>
          <ModalBody>
            <Section>
              <SectionHeader>{t("outgoing-account")}</SectionHeader>
              <Panel>
                <Subtitle>{fromAccount?.account_name}</Subtitle>
                <Title>{fromAccount?.account_no}</Title>
              </Panel>
            </Section>
            {children}
            <Section>
              <SectionHeader>{t("confirm")}</SectionHeader>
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
                variant="bordered"
                color="primary"
                type="password"
                name="password"
                label={
                  otpMessage && isCorporate ? t("otp") : t("transfer-password")
                }
              />
            </Section>
            {!!errorMessage && (
              <span className="text-warning">{errorMessage}</span>
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              onPress={handleModalClose}
              startContent={<HiOutlineArrowLeft className="text-[1.5em]" />}
              className="flex-1"
            >
              {t("change")}
            </Button>
            <SubmitButton
              onSubmit={(e) => {
                setLoading(true);
              }}
              color="primary"
              endContent={<HiOutlineArrowRight className="text-[1.5em]" />}
              className="flex-1"
              isLoading={loading}
            >
              {t("confirm")}
            </SubmitButton>
          </ModalFooter>
        </form>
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

function Panel({
  children,
  className = "",
  imgSrc,
}: {
  children: ReactNode;
  className?: string;
  imgSrc?: string;
}) {
  return (
    <div
      className={`flex flex-row px-md py-sm border rounded-lg border-content4 gap-sm items-center ${className}`}
    >
      {imgSrc && (
        <Image alt={imgSrc} className="w-6 h-6 object-contain" src={imgSrc} />
      )}
      <div className="flex-col flex">{children}</div>
    </div>
  );
}

function Subtitle({ children }: { children: ReactNode }) {
  return (
    <span className="text-content6 text-sm font-medium">
      {children || "\u00A0"}
    </span>
  );
}

function Title({ children }: { children: ReactNode }) {
  return <span className="font-semibold">{children || "\u00A0"}</span>;
}
