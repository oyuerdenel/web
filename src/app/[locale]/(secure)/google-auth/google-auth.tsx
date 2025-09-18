"use client";

import { fetchQRCode, fetchQRSet, fetQROff, reqOffTwoFa } from "@/actions/google-auth";
import { QRCodeResponse, QRRequestBody } from "@/lib/data/types";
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
const TransactionType = "TXN_PWD";
export default function GoogleAuth() {

  const [isSelected, setIsSelected] = useState(false);
  const [authCode, setAuthCode] = useState("");
  const [qrCode, setQrCode] = useState(null as QRCodeResponse | null);

  const [errorMessageGetQR, setErrorMessageGetQR] = useState(
    "" as string | undefined
  );
  const [errorMessageSetQR, setErrorMessageSetQR] = useState(
    "" as string | undefined
  );
  const [errorMessageOffAuth, setErrorMessageOffAuth] = useState(
    "" as string | undefined
  );

  const [loading, setLoading] = useState(true);
  const [loading_req, setLoading_req] = useState(false);

  const t = useTranslations("settings.google-auth");
  const reload = () => {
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
  }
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
    setErrorMessageSetQR("");
    if (!qrCode) {
      setErrorMessageSetQR("QR мэдээлэл ачаалагдаагүй байна. Хуудсыг дахин ачааллуулна уу.");
      return;
    }
    if (auth_code.length !== 6) {
      setErrorMessageSetQR("Баталгаажуулах код 6 оронтой байх ёстой.");
      return;
    }
    const body: QRRequestBody = {
      v_id: qrCode.v_id,
      v_type: TransactionType,
      v_code: auth_code,
    };
    setLoading_req(true)
    try {
      const resp = (await fetchQRSet(body)) as string;
      setErrorMessageSetQR(resp);
    } catch (e) {
      setErrorMessageSetQR("");
      if (e instanceof Error) {
        setErrorMessageSetQR(e.message);
        toast.error(e.message);
      } else if (!!e) {
        setErrorMessageSetQR(e as string);
        toast.error(e as string);
      }
    } finally{
      setLoading_req(false)
    }
  };
  const handleOffSubmit = async () => {
    try {
      const response = await reqOffTwoFa();
      setErrorMessageOffAuth(response.message);
    } catch (e) {
      if (e instanceof Error) {
        toast.error(e.message);
      } else if (!!e) {
        toast.error(e as string);
      }
    }
  };
  if (loading) {
    return <GoogleAuthSkeleton/>;
  }
  if (errorMessageGetQR) {
    return (
      <ErrorPanel
        errorMessage={errorMessageGetQR}
        reload={reload}
      />
    );
  }
  if (!qrCode) {
    return (
      <div>
        <ErrorPanel
          errorMessage={"errorMessageGetQR"}
          reload={reload}
        />
      </div>
    );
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
              шалгах
            </SubmitButton>
          </div>
        </div>
        {errorMessageSetQR && <p className="text-center text-warning">{errorMessageSetQR}</p>}
      </div>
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
