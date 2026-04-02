"use client";
import SubtitledData from "@/components/atom/subtitle-data";
import { Button, useDisclosure } from "@heroui/react";
import RejectModal from "./rejectModal";
import { useState } from "react";
import { useTranslations } from "next-intl";
import InvoiceConfirmOtpIModal from "./confirm-form";
import InvoiceConfirmContent from "./invoice-confirm-content";
import { requestRTP, rtpApprove, rtpReject, RTPResponse } from "@/actions/transfer/invoice";
import { BogdResponse } from "@/types";
import { ApiResponse } from "@/lib/data/types";
import { BogdError, ErrorCode, processResponse } from "@/lib/utils";
import { toast } from "sonner";
import { ZodError } from "zod";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import { useRouter } from "next/navigation";


type Props = {
    name: string;
    amount: number;
    // purpose: string;
    date: string;
    timeLeft: string;
    status: string | React.ReactNode;
    bank: string;
    txnNo: number;
    account: string;
    invoiceAcc: string;
    recieverAccount: string;
    desc: string;
    currCode: string;
    availableBalance: number | undefined;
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
    txnNo,
    account,
    invoiceAcc,
    recieverAccount,
    desc,
    currCode,
    availableBalance,
    mode = "accept",
    onClick
}: Props
) {
    const router = useRouter();
    const t = useTranslations("transfer");
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const inputStyle = { container: "border rounded-md border-default py-xs px-md flex-1 w-full bg-white" };
    const [successResponse, setSuccessResponse] = useState("");
    const [success, setSuccess] = useState(false);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [errorFormResponse, setErrorFormResponse] = useState("");
    const [error, setError] = useState(undefined as string | undefined);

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

    const handleSend = async (password: string, otp?: string) => {
        const currentBalance = Number(availableBalance);
        const invoiceAmount = Number(amount);

        // if (availableBalance === undefined) {
        //     toast.error("Дансны үлдэгдэл тодорхойгүй байна.");
        //     return;
        // }

        if (invoiceAmount > currentBalance) {
            toast.error(`Үлдэгдэл хүрэлцэхгүй байна! (Үлдэгдэл: ${currentBalance}, Дүн: ${invoiceAmount})`);
            return;
        }

        else {
            try {
                const authValue = password || otp;
                if (!authValue) {
                    toast.error("Нууц үг эсвэл ОТП код оруулна уу");
                    return;
                }
                console.log("utguud", authValue, txnNo)
                const rsp = await rtpApprove(authValue, txnNo);
                console.log("resp:::", rsp)
                const response = processResponse(rsp) as ApiResponse<any>;
                console.log("response", response)
                console.log("response", response.message)
                setSuccessResponse(String(response.message));
                setSuccess(response.success);
                setIsOpenResultModal(true);

            } catch (e) {

                console.log("error uu")
                setIsOpenResultModal(true);
                setError(e instanceof Error ? e.message : String(e));
            }
        }

    };

    const handleReject = async (password: string, otp?: string) => {
        try {
            const authValue = password || otp;

            if (!authValue) {
                toast.error("Нууц үг эсвэл ОТП код оруулна уу");
                return;
            }
            console.log("utguud", authValue, txnNo)
            const rsp = await rtpReject(authValue, txnNo);
            const response = processResponse(rsp) as ApiResponse<any>;
            console.log("rsp", rsp)
            console.log("rsp", rsp.message)
            console.log("response", response)
            console.log("response", response.message)

            setSuccessResponse(String(response.message));
            setSuccess(response.success);


            onOpenChange();
            setIsOpenResultModal(true);
        } catch (e) {
            console.log("error shuu")
            setSuccess(false);
            setError(e instanceof Error ? e.message : String(e));
            setIsOpenResultModal(true);
        }
    };


    const resultModal = () => {
        setIsOpenResultModal(false);
        if (success) {
            setIsModalOpen(false);
            router.refresh();

        }
    };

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
                    <Button
                        color="primary"
                        onPress={handleAccept}
                    >
                        Зөвшөөрөх
                    </Button>
                    <Button
                        color="secondary"
                        variant="flat"
                        className="font-bold px-8"
                        onPress={onOpen}
                    >
                        Татгалзах
                    </Button>
                </div>
            </div>
            <RejectModal
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                onSubmit={handleReject}
            />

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
                    <ResponseFailed title={t("failed")}>{error}</ResponseFailed>
                )}
            </ResponseModal>
        </div>
    )
}