"use client";

import { Input } from "@/components/atom";

export default function RecoverPassword(){
    return (
        <>
            <div className="flex flex-col gap-sm">
                <Input
                    isRequired
                    name="loginPassword"
                    label="Нэвтрэх нууц үг"
                    placeholder=" "
                    // onChange={handleChange}
                    autoComplete="off"
                />
                <Input
                    isRequired
                    name="emailAddress"
                    label="Имэйл хаяг"
                    placeholder=" "
                    // onChange={handleChange}
                    autoComplete="off"
                />
                
            </div>
        </>
    )
}