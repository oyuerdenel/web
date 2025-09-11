"use client";

import { fetchQRCode, fetchQRSet, fetQROff } from "@/actions/google-auth";
import Separator from "@/components/atom/separator";
import { QRCodeResponse, QRRequestBody } from "@/lib/data/types";
import { AuthError, processResponse } from "@/lib/utils";
import { useEffect, useState } from "react";
import QR from "./QR";
import { toast } from "sonner";
import { callApi } from "@/lib/data/api.server";
import { Input } from "@/components/atom";
import { Button } from "@/components/ui/button";
import { Divider } from "@heroui/react";
export default function GoogleAuth() {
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
    <div className="w-[600px] flex-col justify-items-start p-lg inline-block">
        <div className="font-semibold mb-lg">
          Хоёр шатлалтай нэвтрэлт (2FA) идэвхижүүлэх
        </div>
        <div className="mb-sm w-[300px]">
            Google Authenticator татаж суулган дараах QR кодыг уншуулна уу
        </div>
        <div className="border-1 p-md justify-items-center">
          <div className="justify-items-center">
              <QR qr_code={qr_code?.qr_code} />
              <div>
                <button onClick={handleOnPress} className="m-1 text-center">
                  QR уншуулах боломжгүй юу?
                </button>
              </div>
          </div>


          {
            visible &&
            <>
              <Divider className="my-xs"/>
              <div>Дараах түлхүүрийг оруулна уу</div>
              <div className="m-1 text-sm">{qr_code?.secret_key}</div>

            </>
          }
        </div>
        <Separator className="my-xs" />
        <div className="mb-sm w-[300px]">Апп-д гарч буй 6 оронтой кодыг оруулна уу</div>
        <div className=" w-[300px] justify-items-center">
          <div>
            <Input
                className="w-[200px]"
                isRequired
                type="text"
                inputMode="numeric"
                onChange={handleChange}
                value={textCode}
            />
            </div>
            <div>
            <Button onClick={handleSubmit} className="mt-lg w-[200px]">click me</Button>

            {message && <p>{message}</p>}

            {!!errorMessage && (
                <span className="text-warning">{errorMessage}</span>
            )}
            </div>
        </div>

        {/* <div>
        <Button onPress={handleOffSubmit}> Унтраах</Button>
        {offMessage && <p>{offMessage}</p>}
        </div> */}
    </div>
  );
}
