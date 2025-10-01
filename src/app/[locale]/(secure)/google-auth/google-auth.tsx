"use client";

import { enableAuth, fetchQRCode } from "@/actions/google-auth";
import { ApiResponse, AuthOnRequestBody, EnableResponse, QRCodeResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import { useEffect, useState } from "react";
import QR from "./QR";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Divider,
  Skeleton,
} from "@heroui/react";
import { useTranslations } from "next-intl";
import { Copy } from "@/components/page/accounts/account-card";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { SubmitButton } from "@/components/atom";
import ResponseModal, { ResponseSuccess } from "@/components/modal/response";
import { TwoFaVerification } from "@/lib/data/consts";
import { BogdResponse } from "@/types";
export default function GoogleAuth({enable,changeEnable}:{enable:boolean,changeEnable :  (value:boolean) => void}) {

  const [authCode, setAuthCode] = useState("");
  const [qrCode, setQrCode] = useState(null as QRCodeResponse | null);

  const [errorMessageGetQR, setErrorMessageGetQR] = useState(
    "" as string | undefined
  );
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
          setErrorMessageGetQR(e.message);
          toast.error(e.message);
        } else if (!!e) {
          setErrorMessageGetQR(e as string);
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
      v_type: TwoFaVerification.v_type,
      v_code: auth_code,
    };
    setLoading_req(true);

    (enableAuth(body))
      .then((data)=>{
        const resp =  processResponse(data);
        if(resp.verified){
          setSuccess(true)
        }
        setErrorMessageEnableAuth(resp.message)
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      })
      .finally(()=> setLoading_req(false))
  };
  if (loading) {
    return <GoogleAuthSkeleton/>;
  }
  return (
    <div className="w-[500px] flex-col justify-items-start p-lg">
      <div className="font-semibold mb-md">{t("google-auth")}</div>
      <div className="justify-items-center w-[400px]">
        <div className="mb-sm">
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
          changeEnable(true);
        }}
      >
        <ResponseSuccess title={errorMessageEnableAuth}/>
      </ResponseModal>
      {/* <div>
      <Button onPress={handleOffSubmit}> Унтраах</Button>
      {offMessage && <p>{offMessage}</p>}
      </div> */}
    </div>
  );
}
export function GoogleAuthSkeleton() {
  const t = useTranslations("settings.google-auth");
  return (
    <div className="w-[500px] flex-col justify-items-start p-lg">
      <div className="font-semibold mb-md">{t("google-auth")}</div>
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
export function ErrorPanel({
  errorMessage,
  reload,
}: {
  errorMessage: any;
  reload?: () => void;
}) {
  return (
    <div>
      {errorMessage}
      {reload && <Button onClick={reload}>Дахин оролдох</Button>}
    </div>
  );
}
