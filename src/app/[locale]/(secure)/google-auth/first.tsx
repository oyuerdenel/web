"use client"
import { QrCode } from "lucide-react";
import { Suspense, useState } from "react";
import Off from "./off";
import GoogleAuth from "./google-auth";

export default function First({
    isEnabled
}:{
    isEnabled : boolean
}){
    const [ enable, setEnable ] = useState(isEnabled)
    if(enable){
        return <Off changeEnable={setEnable} enable={enable}/>
    }
    return (
        <GoogleAuth  changeEnable={setEnable} enable={enable}/>
    );
}