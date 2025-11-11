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
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import { useEffect, useState } from "react";
import Alert from "@/components/molecules/alert";
import TransactionDetails from "./transaction-details";
import Section from "../transfer-section";
import SectionHeader from "./transfer-section-header";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { AuthError } from "@/lib/utils";
import { useTwoFa } from "@/components/context/two-fa";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { IsEnabled } from "@/lib/data/types";

const initialState: BogdResponse<ApproveTransactionResponse> = {
  error: null,
  data: null,
};

export default function ConfirmForm({
  visible = false,
  isOwnAccount = false,
  onClose = () => { },
  transactionFormData,
  transfer,
  otpMessage,
  isCorporate,
  onSuccess = (message, transId) => { },
  isEnabled = null,
  ...props
}: {
  visible: boolean;
  isOwnAccount: boolean;
  onClose: Function;
  transactionFormData?: TransactionFormData;
  otpMessage?: string;
  isCorporate: boolean;
  transfer: Transfer;
  onSuccess?: (message: string, transId?: number) => void;
  isEnabled?: IsEnabled
}) {
  const t = useTranslations("transfer");
  // const approveTransactionWithTransactionForm = approveTransaction.bind(null, transactionFormData)
  const [response, formAction] = useFormState(approveTransaction, initialState);
  const [errorMessage, setErrorMessage] = useState("" as string | undefined);
  const [loading, setLoading] = useState(false);
  const [authCode, setAuthCode] = useState("");

  var router = useRouter();

  const resetForm = () => {
    setAuthCode("");
    setErrorMessage("");
    setLoading(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  useEffect(() => {
    var formResponse: ApproveTransactionResponse | undefined
    try {
      formResponse = processResponse(response) as ApproveTransactionResponse | undefined;
    } catch (e) {
      if (e instanceof AuthError) {
        router.push("/login");
      } else if (e instanceof Error) {
        toast.error(e.message);
      } else if (!!e) {
        toast.error(e as string);
      }
    }

    setLoading(false);
    if (formResponse?.success) {
      // console.log("formResponse", formResponse);
      handleClose();
      onSuccess(formResponse.message, formResponse.transactionId);
    } else if (formResponse?.success === false) {
      setErrorMessage(formResponse?.message);
      // onSuccess("test", 6516513);
    }
  }, [response, onClose, onSuccess]);

  const handleAuthComplete = (otp: string) => {
    // console.log('opt:', otp);
  };

  if (!transactionFormData) return null;
  return (
    <Modal isOpen={visible} onClose={handleClose} backdrop="blur" size="xl">
      <ModalContent className="bg-background">
        <form
          action={formAction}
          onSubmit={() => {
            setLoading(true);
          }}
        >
          <ModalHeader></ModalHeader>
          <ModalBody>
            <TransactionDetails transfer={transfer} />
            <Section>
              {(isCorporate || !isOwnAccount) && (
                <>
                  <SectionHeader>{t("confirm")}</SectionHeader>
                  { isEnabled && <Alert title={t("note").toUpperCase()}>{t("two-fa")}</Alert> }
                  { !!otpMessage && <Alert title={t("note").toUpperCase()}>{otpMessage}</Alert> }
                  { !!otpMessage && !isCorporate && (
                    <Input
                      isRequired
                      name="otp"
                      label={t("otp")}
                      labelPlacement="outside"
                      placeholder="000000"
                    />
                  )}
                  {
                    isEnabled
                    ?
                    <>
                      <TwoFactAuth value={authCode} onChange={(val) => { setAuthCode(val)}}/>
                      <input
                        type="hidden"
                        name="password"
                        value={authCode}
                      />
                    </>
                    :
                    <Input
                      isRequired
                      variant="bordered"
                      color="primary"
                      type="password"
                      name="password"
                      label={isCorporate && otpMessage ? t("otp") : t("transfer-password")}
                    />
                  }

                </>
              )}
              <input
                type="hidden"
                value={JSON.stringify(transactionFormData)}
                name="transactionFormData"
              />
            </Section>
            {!!errorMessage && (
              <span className="text-warning">{errorMessage}</span>
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              onPress={handleClose}
              startContent={<HiOutlineArrowLeft className="text-[1.5em]" />}
              className="flex-1"
            >
              {t("change")}
            </Button>
            <SubmitButton
              isDisabled={loading}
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
