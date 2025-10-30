"use client";

import { enableAuth, fetchQRCode } from "@/actions/two-fa-auth";
import { AuthOnRequestBody, QRCodeResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Button,
  Divider,
  Skeleton,
} from "@heroui/react";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { SubmitButton } from "@/components/atom";
import ResponseModal, { ResponseSuccess } from "@/components/modal/response";
import { useTranslations } from "next-intl";
import QR from "@/components/molecules/QR";
import { CopyButton } from "@/components/atom/copy-button";
import { TwoFaVerification } from "@/lib/data/consts";
import { useQR } from "@/components/context/two-fa-qr";
import Alert from "@/components/molecules/alert";
import withTooltip from "@/components/atom/with-tooltip";
import { cn } from "@/lib/tailwindUtils";
import { LuCopy, LuRefreshCcw } from "react-icons/lu";
export default function TwoFaAuthEnable({ onToggleEnabledState = (value: boolean) => { } }: { onToggleEnabledState?: (enabled: boolean) => void }) {
  const TooltipButton = withTooltip(Button);
  const [authCode, setAuthCode] = useState("");
  const [qrCode, setQrCode] = useState(null as QRCodeResponse | null);
  const [errorMessageEnableAuth, setErrorMessageEnableAuth] = useState(
    "" as string | undefined
  );
  const [success, setSuccess] = useState(false)
  const [loadingEnableAuth, setLoadingEnableAuth] = useState(false);
  const { qr, loadingQR, loadQR } = useQR()

  const t = useTranslations("settings.two-fa");
  useEffect(() => {
    setQrCode(qr)
  }, [qr]);
  useEffect(() => {
    if (!qr) loadQR();
  }, []);
  const handleSubmit = async () => {
    const auth_code = authCode.replace(/\D/g, "");
    setErrorMessageEnableAuth("");
    if (!qrCode) {
      setErrorMessageEnableAuth(t("QR-code-failed"));
      return;
    }
    if (auth_code.length !== 6) {
      setErrorMessageEnableAuth(t("require-6-digits"));
      return;
    }
    const body: AuthOnRequestBody = {
      v_id: qrCode.v_id,
      v_type: TwoFaVerification,
      v_code: auth_code,
    };
    setLoadingEnableAuth(true);
    try {
      const data = await enableAuth(body);
      const resp = processResponse(data);
      if (resp.verified) {
        setSuccess(true);
      }
      setErrorMessageEnableAuth(resp.message);
    } catch (e) {
      setSuccess(false);
      if (e instanceof Error) {
        toast.error(e.message);
        setErrorMessageEnableAuth(e.message);
      } else if (!!e) {
        toast.error(e as string);
        setErrorMessageEnableAuth(e as string);
      }
    } finally {
      setLoadingEnableAuth(false);
    }
  };
  if (loadingQR) {
    return <GoogleAuthSkeleton />;
  }
  return (
    <div className="p-lg border-1 border-content3 flex flex-col gap-md max-w-[44rem]">
      <Alert title="Санамж">
        {t("two-fa-description")}
      </Alert>
      <div>
        <span className="font-semibold">{t("step-one")}</span>
        {t("step-one-description")}
      </div>
      <div className="flex items-center gap-md flex-1">
        <div>
          <QR qr_code={qrCode?.qr_code} />
          <div className="m-xs">
            <Button className="w-full h-xl bg-content3" onPress={() => loadQR()}>
              <LuRefreshCcw
                size="1.25rem"
                className={cn(
                  "text-content6",
                )}
              />
              {t("refresh-qr")}
            </Button>
          </div>

        </div>
        <div className="flex-1 h-full flex flex-col">
          <div className="flex flex-row items-center gap-sm w-full mb-md">
            <Divider className="flex-1" />
            <div className="shrink-0 whitespace-nowrap text-sm text-center text-primary-500">
              {t("secret-key")}
            </div>
            <Divider className="flex-1" />
          </div>
          <div className="flex gap-md w-full mb-md">
            <div className="flex-1 content-center text-center border-1 rounded text-sm w-full">
              {qrCode?.secret_key}
            </div>
            <CopyButton
              className="border-1 rounded content-center"
              content={t("copy-secret-key")}
              value={qrCode ? qrCode.secret_key : ""}
            />
          </div>
        </div>
      </div>
      <div>
        <span className="font-semibold">{t("step-two")}</span>
        {t("step-two-description")}
      </div>
      <div className="flex flex-row gap-md">
        <TwoFactAuth value={authCode} onChange={(val) => { setAuthCode(val) }} />
        <SubmitButton
          className="w-[4rem]"
          color="primary"
          onPress={handleSubmit}
          disabled={!qrCode || loadingEnableAuth}
          isLoading={loadingEnableAuth}
        >
          {t("verify")}
        </SubmitButton>
      </div>
      {!success && <p className="text-start text-warning">{errorMessageEnableAuth}</p>}
      <ResponseModal
        size="sm"
        isOpen={success}
        success={true}
        onClose={() => {
          setSuccess(false)
          onToggleEnabledState(true);
        }}
      >
        <ResponseSuccess title={errorMessageEnableAuth} />
      </ResponseModal>
    </div>
  );
}
export function GoogleAuthSkeleton() {
  const t = useTranslations("settings.two-fa");
  return (
    <div className="p-lg border-1 border-content3 flex flex-col gap-md max-w-[44rem]">
      <Alert title="Санамж">
        {t("two-fa-description")}
      </Alert>
      <div>
        <span className="font-semibold">{t("step-one")}</span>
        {t("step-one-description")}
      </div>
      <div className="flex items-center gap-md">
        <div>
          <Skeleton className="rounded-lg">
            <div className="h-[220px] w-[220px]" />
          </Skeleton>
          <Skeleton className="mx-xs mt-xs rounded-md">
            <div className="h-xl w-[6rem] rounded-md bg-default-200" />
          </Skeleton>
        </div>
        <div className="flex-1">
          <div className="flex flex-row items-center gap-sm w-full mb-md">
            <Divider className="flex-1" />
            <div className="shrink-0 whitespace-nowrap text-sm text-center text-primary-500">
              {t("secret-key")}
            </div>
            <Divider className="flex-1" />
          </div>
          <div className="flex gap-md w-full">
            <Skeleton className="w-full rounded-lg">
              <div className="h-4 w-48 rounded-lg bg-default-200" />
            </Skeleton>
            <Skeleton className="h-xl w-xl rounded-lg">
              <div className="h-xl w-xl rounded-lg bg-default-200" />
            </Skeleton>
          </div>
        </div>
      </div>
      <div>
        <span className="font-semibold">{t("step-two")}</span>
        {t("step-two-description")}
      </div>
      <div className="flex flex-row gap-sm">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="rounded-md">
            <div className="h-10 w-10 rounded-md bg-default-200" />
          </Skeleton>
        ))}
        <Skeleton className="rounded-md">
          <div className="h-10 w-[6rem] rounded-md bg-default-200" />
        </Skeleton>
      </div>
    </div>
  );
}
