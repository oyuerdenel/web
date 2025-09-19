"use client";
import { HiOutlineArrowRight, HiOutlineArrowLeft } from "react-icons/hi2";
import { ApproveTransactionResponse } from "@/actions/transfer";
import { Input, SubmitButton } from "@/components/atom";
import { useFormState } from "react-dom";
import { approveTransaction } from "@/actions/transfer";
import { BogdResponse, Transfer } from "@/types";
import { processResponse } from "@/lib/utils/client";
import { useTranslations } from "next-intl";
import {
  Button,
  Image,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import { ReactNode, useEffect, useState } from "react";
import Alert from "@/components/molecules/alert";
import { Account } from "@/lib/data/types";
import Title from "../atom/title";
import Subtitle from "../atom/subtitle";
import Panel from "../atom/panel";
import SectionHeader from "../page/transfer/transfer-section-header";
import Section from "../page/transfer-section";
import { reqPayEmongolia } from "@/actions/etax";
import { EmongoliaResponse } from "@/lib/data/etax.types";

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

  const [fromAccountP, setFromAccountP] = useState("MN350038008000002401")
  const [regNo, setRegNo] = useState("РЭ85012068")
  const [password, setPassword] = useState("Dasgal90")
  const [refNumber, setRefNumber] = useState("5c6e960c-27f7-4478-a18e-4468a4ab1ac1")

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



  const handleSubmit = () => {
     const body = {
      password : password,
      register_code : refNumber,
      from_acc : fromAccountP,
      invoices : refNumber
    };
    console.log("body",body);
    // (reqPayEmongolia(body) as Promise<BogdResponse<EmongoliaResponse>>)
    //     .then((data) => {
    //       const temp = processResponse(data) as EmongoliaResponse;
    //       console.log("temp",temp)
    //       // if (temp.deal_code) {
    //       //   setSuccessResponse(temp.deal_code);
    //       //   setIsOpenConfirmModal(false);
    //       //   setSuccess(true);
    //       //   setIsOpenResultModal(true);
    //       //   reset();
    //       // }
    //     }).catch((e) => {
    //       console.log("e",e)
    //       // if (e instanceof BogdError && e.code === ErrorCode.ValidationError) {
    //       //   setErrors(e.data);
    //       //   setIsOpenConfirmModal(false);
    //       //   toast.error(t("validation-error-message"));
    //       // }
    //       // else if (e instanceof Error) {
    //       //   setErrorFormResponse(e.message);
    //       //   toast.error(e.message);
    //       // } else if (!!e) {
    //       //   setErrorFormResponse(e as string);
    //       //   toast.error(e as string);
    //       // }
    //     })
    //     // .finally(() => {
    //     //   setSending(false);
    //     // });
  }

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
              onSubmit={(e) => {handleSubmit}}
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
