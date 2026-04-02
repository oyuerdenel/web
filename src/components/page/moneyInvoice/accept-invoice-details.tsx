import SubtitledData from "@/components/atom/subtitle-data";
import { Button, useDisclosure } from "@heroui/react";
import RejectModal from "./rejectModal";
import { useState } from "react";
import { useTranslations } from "next-intl";
import InvoiceConfirmOtpIModal from "./confirm-form";
import InvoiceConfirmContent from "./invoice-confirm-content";
import { requestRTP, RTPResponse } from "@/actions/transfer/invoice";
import { BogdResponse } from "@/types";
import { ApiResponse } from "@/lib/data/types";
import { BogdError, ErrorCode, processResponse } from "@/lib/utils";
import { toast } from "sonner";
import { ZodError } from "zod";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";


type Props = {
    name: string;
    amount: number;
    // purpose: string;
    date: string;
    timeLeft: string;
    status: string | React.ReactNode;
    bank: string;
    bicCode: string;
    account: string;
    invoiceAcc: string;
    recieverAccount: string;
    desc: string;
    currCode: string;
    onClick?: () => void;
    mode?: "accept" | "sent";
};
export default function AcceptInvoiceDetails({
    name,
    amount,
    // purpose,
    date,
    timeLeft,
    status,
    bank,
    bicCode,
    account,
    invoiceAcc,
    recieverAccount,
    desc,
    currCode,
    mode = "accept",
    onClick
}: Props
) {
    const t = useTranslations("transfer");
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const inputStyle = { container: "border rounded-md border-default py-xs px-md flex-1 w-full bg-white" };
    const [successResponse, setSuccessResponse] = useState("");
    const [success, setSuccess] = useState(false);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [errorFormResponse, setErrorFormResponse] = useState("");
    const [errors, setErrors] = useState(undefined as ZodError[] | undefined);

    const handleAccept = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {

    };
    const handleCancelInvoice = () => {


    };

    const handleConfirmModalClose = () => {
        setIsModalOpen(false);
    }
    const handleSend = (password: string, otp?: string) => {
        setIsModalOpen(false);

        const body = {
            password: password || otp,
            from_acc: account,
            curr_code: currCode,
            amount: String(amount),
            to_bank: bicCode,
            to_acc: recieverAccount,
            to_cust_name: name,
            description: desc,
            purpose: "OTHR"

        };
        console.log("body", body);
        (requestRTP(body) as Promise<BogdResponse<RTPResponse>>)
            .then((rsp) => {
                const data = processResponse(rsp) as ApiResponse<RTPResponse>
                console.log("data", data)
                setSuccessResponse(String(data.message));
                setSuccess(data.success);
                setIsOpenResultModal(true);
                // handleReset();

            }).catch((e) => {
                if (e instanceof BogdError && e.code === ErrorCode.ValidationError) {
                    setErrors(e.data);
                }
                else if (e instanceof Error) {
                    setErrorFormResponse(e.message);
                    toast.error(e.message);
                } else if (!!e) {
                    setErrorFormResponse(e as string);
                    toast.error(e as string);
                }
            })
    }

    const resultModal = () => {
        setIsOpenResultModal(false);
        setIsModalOpen(false);

    }

    return (
        <div className="">
            <div className="grid grid-cols-3 gap-md">
                <SubtitledData reversed classNames={inputStyle} subtitle="Шилжүүлэх данс">{account}</SubtitledData>
                <input type="hidden" name="Шилжүүлэх данс" value={account} />
                <SubtitledData reversed classNames={inputStyle} subtitle="Дүн">{amount.toLocaleString()}</SubtitledData>
                <input type="hidden" name="Дүн" value={amount} />
                <SubtitledData reversed classNames={inputStyle} subtitle="Хугацаа">{timeLeft}</SubtitledData>
                <input type="hidden" name="Хугацаа" value={timeLeft} />

                <SubtitledData reversed classNames={inputStyle} subtitle="Хүлээн авагчийн банк">{bank}</SubtitledData>
                <input type="hidden" name="Хүлээн авагчийн банк" value={bank} />
                <SubtitledData reversed classNames={inputStyle} subtitle="Хүлээн авагчийн данс">{recieverAccount}</SubtitledData>
                <input type="hidden" name="Хүлээн авагчийн данс" value={recieverAccount} />
                <SubtitledData reversed classNames={inputStyle} subtitle="Хүлээн авагчийн нэр">{name}</SubtitledData>
                <input type="hidden" name="Хүлээн авагчийн нэр" value={name} />


                {/* <SubtitledData reversed classNames={inputStyle} subtitle={t("purpose")}>{purpose}</SubtitledData>
                <input type="hidden" name={t("purpose")} value={purpose} /> */}

                <div className="flex gap-3">
                    {/* {mode === "accept" ? (
                        <>
                            <Button color="primary" onPress={handleAccept}> {t("accept")} </Button>
                            <Button
                                color="danger"
                                variant="flat"
                                className="font-bold px-8"
                                onPress={onOpen}
                            >
                                {t("reject")}
                            </Button>
                        </>
                    ) : (
                        <Button
                            color="danger"
                            variant="flat"
                            className="font-bold px-8"
                            onPress={handleCancelInvoice}
                        >
                            {t("cancel")}
                        </Button>
                    )} */}
                    <Button
                        color="primary"
                        onPress={handleAccept}
                    >
                        Зөвшөөрөх
                    </Button>
                    <Button
                        color="danger"
                        variant="flat"
                        className="font-bold px-8"
                    // onPress={onOpen}
                    >
                        Татгалзах
                    </Button>
                </div>
            </div>
            {/* <RejectModal isOpen={isOpen} onOpenChange={onOpenChange} /> */}

            <InvoiceConfirmOtpIModal
                isOpen={isModalOpen}
                onClose={handleConfirmModalClose}
                onSubmit={handleSend}>
                <InvoiceConfirmContent
                    fromAccount={account}
                    selectedBank={bank}
                    accountNo={recieverAccount}
                    accountName={name}
                    amount={amount}
                    // purpose={purpose}
                    timeLimit={timeLeft}
                />
            </InvoiceConfirmOtpIModal>

            <ResponseModal
                size="sm"
                isOpen={isOpenResultModal}
                success={success}
                onClose={resultModal}
            >
                {success && (
                    <ResponseSuccess
                        title={t("success")}
                    >
                        <div>
                            {successResponse}
                        </div>
                    </ResponseSuccess>
                )}
                {!success && (
                    <ResponseFailed title={t("failed")}>{successResponse}</ResponseFailed>
                )}
            </ResponseModal>
        </div>
    )
}