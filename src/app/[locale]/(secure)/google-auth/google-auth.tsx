"use client";

import { fetchQRCode, fetchQRSet, fetQROff } from "@/actions/google-auth";
import { QRCodeResponse, QRRequestBody } from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import { useEffect, useState } from "react";
import QR from "./QR";
import { toast } from "sonner";
import { Input } from "@/components/atom";
import { Button } from "@/components/ui/button";
import { Divider } from "@heroui/react";
import { useTranslations } from "next-intl";
export default function GoogleAuth() {
  const t = useTranslations("settings.google-auth");
  const [visible, setVisible] = useState(false);

  const [secretKey, setSecretKey] = useState("");
  const [qr, setQr] = useState("");
  const [VID, setVID] = useState<number>(0);
  const [message, setMessage] = useState("");
  const [textCode, setTextCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("" as string | undefined);
  const [offMessage, setOffMessage] = useState("" as string | undefined);
  const [inputError, setInputError] = useState("")

  const [qr_code, setQrCode] = useState(null as QRCodeResponse | null);
  const handleOnPress = () => {
    setVisible(true);
  };
  useEffect(() => {
    // (fetchQRCode() as Promise<BogdResponse<QRCodeResponse>>)
    //       .then((rsp:any) => {
    //         var resp = processResponse(rsp) as QRCodeResponse;
    //         setSecretKey(resp.secret_key)
    //         setQr(resp.qr_code)
    //         console.log("secret_key:",resp.v_id);
    //       })
    //       .catch((e:any) => {
    //         console.log(e)
    //       })
    //       .finally(() => {

    //       });

    fetchQRCode()
      .then((rsp) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp: QRCodeResponse) => {
        setQrCode(resp);
        setVID(resp.v_id);
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      });
  }, []);
  // const handleChange = (value:number) => {
  //   setTextCode(value);
  // };

  const handleSubmit = async () => {
    const body: QRRequestBody = {
      v_id: VID,
      v_type: "TXN_PWD",
      v_code: textCode,
    };

    try {
      const resp = (await fetchQRSet(body)) as string;
      setMessage(resp);
    } catch (e) {
      setMessage("");
      if (e instanceof Error) {
        setErrorMessage(e.message);
        toast.error(e.message);
      } else if (!!e) {
        setErrorMessage(e as string);
        toast.error(e as string);
      }
    }
  };
  const handleOffSubmit = async () => {
    try {
      const response = await fetQROff();
      console.log("response::", response)
      setOffMessage(response.message)
    } catch (e) {
      if (e instanceof Error) {
        setErrorMessage(e.message);
        toast.error(e.message);
      } else if (!!e) {
        setErrorMessage(e as string);
        toast.error(e as string);
      }
    }
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/\D/g, "");
    if (v.length > 6) v = v.slice(0, 6);
    if (v.length < 6){
      setInputError("Оруулсан тоо 6 оронтой байх ёстой.")
    }
    setTextCode(v);
  };
  return (
    <div className="w-[500px] flex-col justify-items-start p-lg">
        <div className="font-semibold mb-lg">
          {t("google-auth")}
        </div>
        <div className="w-[400px] mb-md">
            {t("step-one")}
        </div>
        <div className={`w-[300px] ${!visible ? "justify-items-center" : "justify-items-start"} mb-md`}>
          <QR qr_code={qr_code?.qr_code} />
          {
            !visible ?
            <div>
              <button onClick={handleOnPress} className="text-center text-sm">
                {t("cant-qr")}
              </button>
            </div>
            :
            <div className="mt-sm">
              <div className="mb-sm">{t("secret-key")}</div>
              <div className="m-1 pl-md text-sm">{qr_code?.secret_key}</div>
            </div>
          }
        </div>
        <Divider className="mb-md w-[300px]"/>
        <div className="mb-sm w-[300px]">{t("step-two")}</div>
        <div className="w-[300px] justify-items-center mb-md">
          <div>
            <Input
                className="basis-2/3"
                isRequired
                type="text"
                inputMode="numeric"
                onChange={handleChange}
                value={textCode}
            />
          </div>
        </div>
        <Divider className="mb-md w-[300px]"/>
        {message && <p>{message}</p>}

        {!!errorMessage && (
            <span className="text-warning">{errorMessage}</span>
        )}
        <div className="w-[300px] justify-items-center">
          <div>
            <Button onClick={handleSubmit}>Шалгах</Button>
          </div>
        </div>
        {/* <div>
        <Button onPress={handleOffSubmit}> Унтраах</Button>
        {offMessage && <p>{offMessage}</p>}
        </div> */}
    </div>
  );
}
