"use client";
import { HiOutlineArrowRight, HiOutlineArrowLeft } from "react-icons/hi2";
import { Input, SubmitButton } from "@/components/atom";
import { useTranslations } from "next-intl";
import {
  Button,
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
import { requestConfirmation } from "@/actions/transfer/dbs";
import Section from "../../transfer-section";
import SectionHeader from "../transfer-section-header";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { SendCodeResponse } from "@/lib/data/types";

export default function ConfirmOtpModal({
  onClose = () => { },
  onSubmit = (otp: string, v_id: string) => { },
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
  onClose?: Function;
  amount?: number;
  header?: ReactNode;
  onSuccess?: (message: string, transId?: number) => void;
  sending?: boolean;
  onSubmit?: (otp: string, v_id: string) => void;
}) {
  const t = useTranslations("transfer");

  const [errorMessage, setErrorMessage] = useState("" as string | undefined);
  const [otp, setOtp] = useState("");
  const [v_id, setVId] = useState("")
  const [otpMessage, setOtpMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      requestConfirmation()
        .then((rsp) => {
          return Promise.resolve(processResponse(rsp));
        })
        .then((resp: { message: string, vId : string }) => {
            setVId(resp.vId)
            setOtpMessage(resp.message);
        })
        .catch((e) => {
          setOtpMessage("");
          setVId("")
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
    setVId("");
    setLoading(false);
    setErrorMessage("");
  }

  const handleModalClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = useCallback(() => {
    onSubmit(otp,v_id);
  }, [otp, v_id]);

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
          <Section>
            <SectionHeader>{t("confirm")}</SectionHeader>
            {loading && <Spinner />}
            {!loading && !!otpMessage && (
              <Alert title={t("note").toUpperCase()}>{otpMessage}</Alert>
            )}
            <TwoFactAuth value={otp} onChange={(val) => { setOtp(val); setErrorMessage(""); }} />
            <input type="hidden" name="code" value={otp} />
            <input type="hidden" name="v_id" value={v_id} />
          </Section>
          {!!errorMessage && (
            <span className="text-warning">{errorMessage}</span>
          )}
          {children}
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
            // isDisabled={loading || sending || (!v_id && !otp)}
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

