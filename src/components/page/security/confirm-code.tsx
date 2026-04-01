"use client";

import { useMemo, useState } from "react";
import { Button, Checkbox } from "@heroui/react";
import { confirmCode, sendConfirmation } from "@/actions/security";
import { processResponse } from "@/lib/utils/client";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { useTranslations } from "next-intl";

import { CancelButton } from "@/components/atom";
import { BogdError } from "@/lib/utils";
import { debounce } from "lodash";
import PasswordTimer from "@/components/organism/password-timer";
import { TokenTimer } from "@/components/molecules";
import Separator from "@/components/atom/separator";
import { useRouter } from "next/navigation";

export default function ConfirmCodeForms({
    vId = "",
    userData = null,
    onSendSuccess = () => { },
    onConfirmSuccess = () => { },
    onError = () => { },
    onCancel = (e: any) => { }
}: {
    vId: string | number;
    userData: any;
    onSendSuccess?: Function;
    onConfirmSuccess?: Function;
    onError?: Function;
    onCancel?: (e: any) => void;
}) {
    const t = useTranslations("security");
    const router = useRouter();
    const [code, setCode] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [selected, setSelected] = useState("mobile");
    const [timerExpired, setTimerExpired] = useState(false);
    const [initialized, setInitialized] = useState(false);

    const debouncedSend = useMemo(
        () =>
            debounce(async (method: string) => {
                const formData = new FormData();
                formData.append("method", method);
                try {
                    const resp = processResponse(await sendConfirmation(formData));
                    onSendSuccess?.(resp);

                } catch (e) {
                    onError(e);
                }
            }, 500),
        [onSendSuccess, onError]
    );

    if (!initialized && userData) {
        debouncedSend(selected);
        setInitialized(true);
    }

    // const handleResetCode = async () => {
    //     setErrorMessage("");
    //     await debouncedSend(selected);
    //     setTimerExpired(false);
    // };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        try {
            const resp = await processResponse(await confirmCode(formData));
            onConfirmSuccess(formData.get("remember_this_device") ?? false);
        } catch (e) {
            setCode("");
            if (e instanceof BogdError) {
                setErrorMessage(e.message);
            }
            onError(e);
        }
        return false
    };

    return (
        <div>

            <form onSubmit={handleSubmit}>
                <h3>Бүртгэлгүй төхөөрөмжөөс нэвтэрч байна баталгаажуулах код таны <b>{userData?.mobile}</b> дугаар луу илгээгдсэн.</h3>
                <div className="">
                    <TwoFactAuth classNames="mt-2" value={code} onChange={(val) => { setCode(val); setErrorMessage(""); }} />

                    <input type="hidden" name="code" value={code} />
                    <input type="hidden" name="v_id" value={vId} />
                    {errorMessage && <span className="text-danger">{errorMessage}</span>}
                    <div className="flex items-center  mt-1">

                        <a href="#" className="text-primary-500  cursor-pointer hover:text-primary-600 "
                            onClick={(e) => {
                                e.preventDefault();
                                debouncedSend(selected);
                            }}>Дахин код авах:</a>

                        <div className="inline-flex items-center ">
                            <TokenTimer
                                disableRefresh
                                onComplete={() => {
                                    router.push("/login");
                                }}
                            />
                        </div>
                    </div>
                </div>
                <Separator className="my-xs mt-2" />
                <div className="mt-2">
                    <Checkbox name="remember_this_device" value="1">
                        {t("remember-this-device")}
                    </Checkbox>
                </div>
                <div className="flex gap-1 mt-4">
                    <Button type="submit" color="primary">
                        {t("verify")}
                    </Button>
                    <CancelButton onPress={onCancel} />
                </div>
            </form>
        </div>
    );
}
