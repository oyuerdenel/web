"use client";
import { HiOutlineArrowRight, HiOutlineArrowLeft } from "react-icons/hi2";
import { ApproveTransactionResponse } from "@/actions/transfer";
import { Input, Button, SubmitButton } from "@/components/atom";
import { TransactionFormData } from "@/types/transfer";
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
import Separator from "@/components/atom/separator";
import MoneySpan from "@/components/atom/money-span";
import Alert from "@/components/molecules/alert";

const initialState: BogdResponse<ApproveTransactionResponse> = {
  error: null,
  data: null,
};

export default function ConfirmForm({
  visible = false,
  onClose = () => {},
  transactionFormData,
  transfer,
  otpMessage,
  isCorporate,
  onSuccess = (message, transId) => {},
  ...props
}: {
  visible: boolean;
  onClose: Function;
  transactionFormData?: TransactionFormData;
  otpMessage?: string;
  isCorporate: boolean;
  transfer: Transfer;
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
  if (!transactionFormData) return null;
  return (
    <Modal
      isOpen={visible}
      onClose={handleModalClose}
      backdrop="blur"
      size="xl"
    >
      <ModalContent className="bg-background">
        <form action={formAction}>
          <ModalHeader></ModalHeader>
          <ModalBody>
            <TransactionDetails
              transactionFormData={transactionFormData}
              transfer={transfer}
            />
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
              <input
                type="hidden"
                value={JSON.stringify(transactionFormData)}
                name="transactionFormData"
              />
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

function TransactionDetails({
  transactionFormData,
  transfer,
}: {
  transactionFormData: TransactionFormData;
  transfer: Transfer;
}) {
  const t = useTranslations("transfer");

  return (
    <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1">
      <Section>
        <SectionHeader>{t("outgoing-account")}</SectionHeader>
        <Panel>
          <Subtitle>{transfer.senderAccountName}</Subtitle>
          <Title>{transfer.senderAccountNumber}</Title>
        </Panel>
      </Section>
      <Separator />
      <Section>
        <SectionHeader>{t("receiver")}</SectionHeader>
        <Panel imgSrc={transfer?.recipientBankObj?.logo_url}>
          <Subtitle>{t("receiving-bank")}</Subtitle>
          <Title>{transfer.recipientBank}</Title>
        </Panel>
        <Panel>
          <Subtitle>{t("receivers-account")}</Subtitle>
          <Title>{transfer.recipientAccountNumber}</Title>
        </Panel>
        <Panel>
          <Subtitle>{t("receivers-account-name")}</Subtitle>
          <Title>{transfer.recipientAccountName}</Title>
        </Panel>
      </Section>
      <Separator />
      <Section>
        <SectionHeader>{t("transfer-info")}</SectionHeader>
        <div className="gap-sm flex flex-row">
          <Panel className="flex-1">
            <Subtitle>{t("amount")}</Subtitle>
            <Title>
              <MoneySpan>{transfer.amount || 0}</MoneySpan>
            </Title>
          </Panel>
          <Panel>
            <Subtitle>{t("currency")}</Subtitle>
            <Title>{transfer.senderCurrency}</Title>
          </Panel>
        </div>
        <Panel>
          <Subtitle>{t("transaction-description")}</Subtitle>
          <Title>
            {transfer.description !== "" ? transfer.description : ""}
          </Title>
        </Panel>
      </Section>
    </div>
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
