import SubtitledData from "@/components/atom/subtitle-data";
import { Button, useDisclosure } from "@heroui/react";
import RejectModal from "./rejectModal";
import InvoiceConfirmOtpIModal from "./confirm-form";
import InvoiceConfirmContent from "./invoice-confirm-content";
import { useState } from "react";


type Props = {
    demandant: string;
    amount: number;
    purpose: string;
    date: string;
    timeLeft: string;
    status: string;
    bank: string;
    account: string;
    recieverAccount: string;
    onClick?: () => void;
};
export default function AcceptInvoiceDetails({
    demandant,
    amount,
    purpose,
    date,
    timeLeft,
    status,
    bank,
    account,
    recieverAccount,
    onClick
}: Props
) {
    const {isOpen, onOpen, onOpenChange } = useDisclosure();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const inputStyle = { container: "border rounded-md border-default py-xs px-md flex-1 w-full bg-white" };

    const handleAccept = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        console.log("Invoice cancelled");
    };

    const handlePDFDownload = () => {
        console.log("Downloading PDF");
    }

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
                <SubtitledData reversed classNames={inputStyle} subtitle="Илгээгч банк">{bank}</SubtitledData>
                <input type="hidden" name="Илгээгч банк" value={bank} />
                <SubtitledData reversed classNames={inputStyle} subtitle="Илгээгчийн данс (IBAN)">{account}</SubtitledData>
                <input type="hidden" name="sendersEmail" value={account} />
                <SubtitledData reversed classNames={inputStyle} subtitle="Хүлээн авагч данс">{recieverAccount}</SubtitledData>
                <input type="hidden" name="Хүлээн авагч данс" value={recieverAccount} />
                <SubtitledData reversed classNames={inputStyle} subtitle="Дүн">{amount.toLocaleString()}</SubtitledData>
                <input type="hidden" name="Дүн" value={amount} />
                <SubtitledData reversed classNames={inputStyle} subtitle="Зориулалт">{purpose}</SubtitledData>
                <input type="hidden" name="Зориулалт" value={purpose} />
                <SubtitledData reversed classNames={inputStyle} subtitle="Хугацаа">{timeLeft}</SubtitledData>
                <input type="hidden" name="Хугацаа" value={timeLeft} />
                <div className="flex gap-3">
                    <Button color="primary" onPress={handleAccept}> Зөвшөөрөх </Button>
                    <Button 
                        color="danger" 
                        variant="flat" 
                        className="font-bold px-8"
                        onPress={onOpen}
                    > 
                        Татгалзах 
                    </Button>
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
                      accountName={demandant}
                      amount={amount}
                      purpose={purpose}
                      timeLimit={timeLeft}
                    />
                  </InvoiceConfirmOtpIModal>
        </div>
    )
}