"use client"

import { fetchQR } from "@/actions/google-auth";
import Separator from "@/components/atom/separator";
import { response } from "@/lib/data/api.server";
import { Payee, QRCodeResponse } from "@/lib/data/types";
import { AuthError, processResponse } from "@/lib/utils";
import { BogdResponse } from "@/types";
import { Button, Image, Input } from "@heroui/react";
import { useEffect, useState } from "react";
import QR from "./QR";
export default function GoogleAuth(){
    const [visible,setVisible]= useState(false)

    const [secretKey, setSecretKey] = useState("")
    const [qr, setQr] = useState("")
    const handleOnPress = () =>{
        setVisible(true)
    }
    useEffect(()=>{
        (fetchQR() as Promise<BogdResponse<QRCodeResponse>>)
              .then((rsp:any) => {
                var resp = processResponse(rsp) as QRCodeResponse;
                setSecretKey(resp.secret_key)
                setQr(resp.qr_code)
                console.log("secret_key:",resp.v_id);
              })
              .catch((e:any) => {
                console.log(e)
              })
              .finally(() => {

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
                            otpauth = {qr}
                        />
                        <Button onPress={handleOnPress}>
                            QR code уншигдахгүй: {qr}
                        </Button>
                        {
                            visible &&
                            (
                                <p>xxx-xx-xxx</p>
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
