"use client";

import { fetchQRCode, fetchQRSet } from "@/actions/google-auth";
import Separator from "@/components/atom/separator";
import { QRCodeResponse, QRRequestBody } from "@/lib/data/types";
import { AuthError, processResponse } from "@/lib/utils";
import { Button, Input } from "@heroui/react";
import { useEffect, useState } from "react";
import QR from "./QR";
import { toast } from "sonner";
import { callApi } from "@/lib/data/api.server";
export default function GoogleAuth() {
  const [visible, setVisible] = useState(false);

  const [secretKey, setSecretKey] = useState("");
  const [qr, setQr] = useState("");
  const [VID, setVID] = useState<number>(0);
  const [message, setMessage] = useState("");
  const [textCode, setTextCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("" as string | undefined);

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
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTextCode(e.target.value);
  };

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
  return (
    <div>
      googleAuthentication
      <div></div>
      <div className="">
        <div className="grid grid-cols-6">
          <ul className="col-span-3">
            <li> Google Authenticator татаж суулгах </li>
            <li> Google Authenticator-т бүртгүүлэх </li>
            <li> Нэвтрээд QR code уншуулах </li>
          </ul>
          <div className="col-span-3">
            <QR qr_code={qr_code?.qr_code} />
            <Button onPress={handleOnPress}>QR code уншигдахгүй: {qr}</Button>
            {visible && <p>{qr_code?.secret_key}</p>}
          </div>
          <Separator className="col-span-6" />
          <div className="col-span-3">text</div>
          <div className="col-span-3">
            <Input
              isRequired
              name="text-code"
              label="text code оруулах"
              onChange={handleChange}
              value={textCode}
            />
            <Button onPress={handleSubmit}>click me</Button>

            {message && <p>{message}</p>}

             {!!errorMessage && (
            <span className="text-warning">{errorMessage}</span>
          )}
          </div>
        </div>
      </div>
      <div></div>
    </div>
  );
}
