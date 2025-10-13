"use client";

import { enableAuth, fetchQRCode } from "@/actions/two-fa-auth";
import { AuthOnRequestBody, QRCodeResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import { useEffect, useState } from "react";
import QR from "./QR";
import { toast } from "sonner";
import {
  Divider,
  Skeleton,
} from "@heroui/react";
import { Copy } from "@/components/page/accounts/account-card";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { SubmitButton } from "@/components/atom";
import ResponseModal, { ResponseSuccess } from "@/components/modal/response";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { TwoFaVerificationType } from "@/global";
import { useTwoFa } from "@/components/context/two-fa";
export default function AuthOn() {
  const { refreshIsEnable } = useTwoFa();
  const router = useRouter();
  const [authCode, setAuthCode] = useState("");
  const [qrCode, setQrCode] = useState(null as QRCodeResponse | null);
  const [errorMessageEnableAuth, setErrorMessageEnableAuth] = useState(
    "" as string | undefined
  );
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(true);
  const [loading_req, setLoading_req] = useState(false);

  const t = useTranslations("settings.two-fa");
  let loaded = false;
  useEffect(() => {
    if (loaded) return;
    loaded = true;
    setLoading(true);
    fetchQRCode()
      .then((rsp) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp: QRCodeResponse) => {
        setQrCode(resp);
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      })
      .finally(() => {setLoading(false)});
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
      v_type: TwoFaVerificationType,
      v_code: auth_code,
    };
    setLoading_req(true);

    try {
      setLoading_req(true);
      const data = await enableAuth(body);
      const resp = processResponse(data);
      if (resp.verified) {
        await refreshIsEnable();
        setSuccess(true);
      }
      setErrorMessageEnableAuth(resp.message);
    } catch (e) {
      if (e instanceof Error) {
        toast.error(e.message);
      } else if (!!e) {
        toast.error(e as string);
      }
    } finally {
      setLoading_req(false);
    }
  };
  if (loading) {
    return <GoogleAuthSkeleton/>;
  }
  return (
    <div className="w-[500px] flex-col justify-items-start p-lg">
      <div className="font-semibold mb-sm text-center justify-center">{t("setup-two-fa")}</div>
      <div className="text-sm/5 mb-sm text-justify w-[400px]">{t("two-fa-description")}</div>
      <div className="justify-items-center w-[400px]">
        <div className="justify-self-start mb-sm">
          <span className="font-semibold">{t("step-one")}</span>
          {t("step-one-description")}
        </div>
        <QR qr_code={qrCode?.qr_code} />
        <div className="justify-items-center gap-lg p-sm">
          <div className="flex flex-row items-center gap-sm w-full mb-md">
            <Divider className="flex-1" />
            <div className="shrink-0 whitespace-nowrap text-sm text-center">
              {t("secret-key")}
            </div>
            <Divider className="flex-1" />
          </div>
          <div className="flex flex-row items-stretch gap-md w-full">
            <div className="flex-1 flex items-center border-1 rounded self-stretch">
              <div className="py-xs px-sm text-sm w-full">{qrCode?.secret_key}</div>
            </div>
            <div className="content-center">
              <Copy
                className="border-1 rounded"
                content={t("copy-secret-key")}
                value={qrCode ? qrCode.secret_key : ""}
              />
            </div>
          </div>
        </div>
        <Divider className="my-md" />
        <div className="justify-self-start">
          <span className="font-semibold">{t("step-two")}</span>
          {t("step-two-description")}
        </div>
        <div className="flex flex-row items-center gap-md w-full">
          <TwoFactAuth value={authCode} onChange={(val) => { setAuthCode(val)}}/>
          <div className="my-md h-full w-[100px]">
            <SubmitButton
              className="w-full"
              color="primary"
              onPress={handleSubmit}
              disabled={!qrCode || loading_req}
              isLoading={loading_req}
            >
              {t("verify")}
            </SubmitButton>
          </div>
        </div>
        {!success && <p className="text-center text-warning">{errorMessageEnableAuth}</p>}
      </div>
      <ResponseModal
        size="sm"
        isOpen={success}
        success={true}
        onClose={() => {
          router.refresh()
        }}
      >
        <ResponseSuccess title={errorMessageEnableAuth}/>
      </ResponseModal>
    </div>
  );
}
export function GoogleAuthSkeleton() {
  const t = useTranslations("settings.two-fa");
  return (
    <div className="w-[500px] flex-col justify-items-start p-lg">
      <div className="font-semibold mb-md">{t("setup-two-fa")}</div>
      <div className="justify-items-center w-[400px]">
        <div className="justify-self-start flex flex-row mb-sm gap-sm">
          <span className="font-semibold m-0 shrink-0 whitespace-nowrap">
            {t("step-one")}
          </span>
          <Skeleton className="w-full rounded-lg">
            <div className="h-3 w-64 rounded-lg bg-default-200" />
          </Skeleton>
        </div>
        <Skeleton className="rounded-lg">
          <div className="h-[220px] w-[220px]" />
        </Skeleton>
        <div className="justify-items-center gap-lg p-sm my-md">
          <div className="flex flex-row items-stretch gap-md">
            <Skeleton className="w-full rounded-lg">
              <div className="h-4 w-48 rounded-lg bg-default-200" />
            </Skeleton>
            <div className="content-center">
              <Skeleton className="h-xl w-xl rounded-lg">
                <div className="h-xl w-xl rounded-lg bg-default-200" />
              </Skeleton>
            </div>
          </div>
        </div>
        <Divider className="my-md" />
        <div className="justify-self-start flex flex-row mb-sm gap-sm">
          <span className="font-semibold m-0 shrink-0 whitespace-nowrap">
            {t("step-two")}
          </span>
          <Skeleton className="w-full rounded-lg">
            <div className="h-3 w-64 rounded-lg bg-default-200" />
          </Skeleton>
        </div>
        <div className="flex flex-row items-center gap-md w-full">
           <div
            className="flex items-center gap-1"
            aria-busy="true"
            aria-label="OTP fields are loading"
          >
            {Array.from({ length : 6 }).map((_, i) => (
              <Skeleton key={i} className="rounded-md">
                <div className="h-10 w-10 rounded-md bg-default-200" />
              </Skeleton>
            ))}
          </div>
          <div className="my-md h-full w-[100px]">
            <Skeleton className="rounded-md">
              <div className="h-10 w-full rounded-md bg-default-200" />
            </Skeleton>
          </div>
        </div>
      </div>
    </div>
  );
}
