"use client";
import { HiOutlineArrowRight, HiOutlineArrowLeft } from "react-icons/hi2";
import { Input, SubmitButton } from "@/components/atom";
import { useTranslations } from "next-intl";
import {
  Alert,
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Spinner,
} from "@heroui/react";
import { Children, ReactNode, useCallback, useEffect, useState } from "react";
import Section from "../../transfer-section";
import SectionHeader from "../transfer-section-header";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import Separator from "@/components/atom/separator";
import { requestConfirmation } from "@/actions/transfer/dbs";
import { processResponse } from "@/lib/utils";
import { toast } from "sonner";

export default function ConfirmOtpModal({
  onClose = () => {},
  onSubmit = (otp: string, v_id: string) => {},
  onSuccess = (message, transId) => {},
  onResend = () => {},
  children = null,
  sending = false,
  isOpen = false,
  header,
  amount = 0,
  requestError = false,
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
  onResend?: () => void;
  requestError: boolean;
}) {
  const childrenArray = Children.toArray(children);
  const detailContent = childrenArray[0] ?? null;
  const errorContent = childrenArray[1] ?? null;

  const t = useTranslations("transfer");
  const t_global = useTranslations("global");
  const t_dbs = useTranslations("transfer.dbs");

  const [errorMessage, setErrorMessage] = useState("" as string);
  const [otp, setOtp] = useState("");
  const [v_id, setVId] = useState("");
  const [otpMessage, setOtpMessage] = useState("");
  const [otpHasError, setOtpHasError] = useState(false);
  const [loading, setLoading] = useState(false);

  const OTP_DURATION = 60;

  const [timeLeft, setTimeLeft] = useState(0);
  const [canResend, setCanResend] = useState(true);
  const sendCode = useCallback(() => {
    onResend();
    setErrorMessage("");
    setLoading(true);
    setOtp("");
    setVId("");
    requestConfirmation()
      .then((rsp) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp: { message: string; vId: string }) => {
        setVId(resp.vId);
        setOtpMessage(resp.message);
        setTimeLeft(OTP_DURATION);
        setCanResend(false);
      })
      .catch((e) => {
        setOtpMessage("");
        setVId("");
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
  }, [onResend, OTP_DURATION]);
  const reset = useCallback(() => {
    setOtpMessage("");
    setOtp("");
    setVId("");
    setLoading(false);
    setErrorMessage("");
  }, []);

  useEffect(() => {
    if (isOpen) {
      sendCode();
    } else {
      reset();
    }
  }, [isOpen, reset, sendCode]);
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  useEffect(() => {
    if (timeLeft <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleModalClose = () => {
    reset();
    onClose();
    setOtpHasError(false);
  };

  const handleSubmit = useCallback(() => {
    setOtpHasError(false);
    if (otp.length === 0) {
      toast.error(t_dbs("otp-required"));
      setOtpHasError(true);
      return;
    }
    if (otp.length !== 6) {
      toast.error(t_dbs("otp-length"));
      setOtpHasError(true);
      return;
    }
    onSubmit(otp, v_id);
  }, [otp, v_id, onSubmit, t_dbs]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleModalClose}
      backdrop="blur"
      size="2xl"
      {...props}
    >
      <ModalContent className="bg-background">
        <ModalHeader>{header}</ModalHeader>
        <ModalBody>
          {detailContent}
          <Separator className="my-xs col-span-6" />
          {!requestError && (
            <Section>
              <SectionHeader>{t("confirm")}</SectionHeader>
              <div className="w-full flex justify-center">
                {loading && <Spinner />}
                {!loading && !!otpMessage && otpMessage}
              </div>
              <div className="flex flex-row gap-md w-full mt-md justify-center">
                <TwoFactAuth
                  value={otp}
                  onChange={(val) => setOtp(val.replace(/\D/g, ""))}
                  classNames="!gap-sm"
                  hasError={otpHasError}
                />
                <input type="hidden" name="code" value={otp} />
                <input type="hidden" name="v_id" value={v_id} />
              </div>
              <div className="w-full flex justify-center items-center gap-sm">
                <span className="text-sm">{t_dbs("didnt-receive-otp")}</span>
                <Button
                  onPress={sendCode}
                  isDisabled={!canResend || loading}
                  variant="light"
                  className="px-0 font-semibold text-primary-500"
                >
                  {!canResend
                    ? `${t_dbs("resend_short")} ( ${formatTime(timeLeft)} )`
                    : `${t_dbs("resend")}`}
                </Button>
              </div>
            </Section>
          )}
          {errorMessage ? (
            <span className="text-warning">{errorMessage}</span>
          ) : (
            errorContent
          )}
        </ModalBody>
        <ModalFooter>
          <Button
            isDisabled={loading || sending}
            onPress={handleModalClose}
            startContent={<HiOutlineArrowLeft className="text-[1.5em]" />}
            className="flex-1"
          >
            {!requestError ? `${t("change")}` : `${t_global("back")}`}
          </Button>
          {!requestError && (
            <SubmitButton
              isDisabled={loading || sending || (!v_id && !otp)}
              onPress={handleSubmit}
              color="primary"
              endContent={<HiOutlineArrowRight className="text-[1.5em]" />}
              className="flex-1"
              isLoading={loading || sending}
            >
              {t("confirm")}
            </SubmitButton>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
