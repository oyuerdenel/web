"use client"

import { fetchQRCode } from "@/actions/google-auth";
import Separator from "@/components/atom/separator";
import { QRCodeResponse } from "@/lib/data/types";
import { AuthError, processResponse } from "@/lib/utils";
import { Button, Input } from "@heroui/react";
import { useEffect, useState } from "react";
import QR from "./QR";
import { toast } from "sonner";
export default function GoogleAuth(){
    const [visible,setVisible]= useState(false)

    const [secretKey, setSecretKey] = useState("")
    const [qr, setQr] = useState("")

    const [qr_code, setQrCode] = useState(null as QRCodeResponse | null)
    const handleOnPress = () =>{
        setVisible(true)
    }
    useEffect(()=>{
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
            })
            .catch((e) => {
            if (e instanceof Error) {
                toast.error(e.message);
            } else if (!!e) {
                toast.error(e as string);
            }
            });
    },[])
    return(
        <div>
            googleAuthentication
            <div>

            </div>
            <div className="">
                <div className="grid grid-cols-6">
                    <ul className="col-span-3">
                        <li> Google Authenticator татаж суулгах </li>
                        <li> Google Authenticator-т бүртгүүлэх </li>
                        <li> Нэвтрээд QR code уншуулах </li>
                    </ul>
                    <div className="col-span-3">
                        <QR
                            qr_code = {qr_code?.qr_code}
                        />
                        <Button onPress={handleOnPress}>
                            QR code уншигдахгүй: {qr}
                        </Button>
                        {
                            visible &&
                            (
                                <p>{qr_code?.secret_key}</p>
                            )
                        }
                    </div>
                    <Separator className="col-span-6"/>
                    <div className="col-span-3">
                        text
                    </div>
                    <div className="col-span-3">
                        <Input

                        />
                    </div>
                </div>
            </div>

            <div>

            </div>

        </div>
    )
}
