import SubtitledData from "@/components/atom/subtitle-data";
import { Button, useDisclosure } from "@heroui/react";
import RejectModal from "./rejectModal";
import InvoiceConfirmOtpIModal from "./confirm-form";
import InvoiceConfirmContent from "./invoice-confirm-content";
import { useState } from "react";
import { useTranslations } from "next-intl";


type Props = {
    name: string;
    amount: number;
    purpose: string;
    date: string;
    timeLeft: string;
    status: string;
    bank: string;
    account: string;
    recieverAccount: string;
    onClick?: () => void;
    mode?: "accept" | "sent";
};
export default function AcceptInvoiceDetails({
    name,
    amount,
    purpose,
    date,
    timeLeft,
    status,
    bank,
    account,
    recieverAccount,
    mode = "accept",
    onClick
}: Props
) {
    const t = useTranslations("paymentRequest");
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const inputStyle = { container: "border rounded-md border-default py-xs px-md flex-1 w-full bg-white" };

    const handleAccept = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        console.log("Invoice cancelled");
    };
    const handleCancelInvoice = () => {
        console.log("Нэхэмжлэх цуцлагдлаа");

    };

    const handleConfirmModalClose = () => {
        setIsModalOpen(false);
    }
    const handleSend = () => {
        setIsModalOpen(false);
        console.log("Invoice approved and OTP confirmed");
    }

    return (
        <div className="">
            <div className="grid grid-cols-3 gap-md">
                <SubtitledData reversed classNames={inputStyle} subtitle={t("sender-bank")}>{bank}</SubtitledData>
                <input type="hidden" name={t("sender-bank")} value={bank} />
                <SubtitledData reversed classNames={inputStyle} subtitle={t("sender-account")}>{account}</SubtitledData>
                <input type="hidden" name={t("sender-account")} value={account} />
                <SubtitledData reversed classNames={inputStyle} subtitle={t("receiver-account")}>{recieverAccount}</SubtitledData>
                <input type="hidden" name={t("receiver-account")} value={recieverAccount} />
                <SubtitledData reversed classNames={inputStyle} subtitle={t("amount")}>{amount.toLocaleString()}</SubtitledData>
                <input type="hidden" name={t("amount")} value={amount} />
                <SubtitledData reversed classNames={inputStyle} subtitle={t("purpose")}>{purpose}</SubtitledData>
                <input type="hidden" name={t("purpose")} value={purpose} />
                <SubtitledData reversed classNames={inputStyle} subtitle={t("time-limit")}>{timeLeft}</SubtitledData>
                <input type="hidden" name={t("time-limit")} value={timeLeft} />
                <div className="flex gap-3">
                    {mode === "accept" ? (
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
                    )}
                </div>
            </div>
            <RejectModal isOpen={isOpen} onOpenChange={onOpenChange} />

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
                    purpose={purpose}
                    timeLimit={timeLeft}
                />
            </InvoiceConfirmOtpIModal>
        </div>
    )
}