import SubtitledData from "@/components/atom/subtitle-data";
import { Button } from "@heroui/react";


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
    const inputStyle = { container: "border rounded-md border-default py-xs px-md flex-1 w-full bg-white" };

    const handleAccept = () => {
        console.log("Invoice accepted");
    };

    const handleCancel = () => {
        console.log("Invoice cancelled");
    };

    const handlePDFDownload = () => {
        console.log("Downloading PDF");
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
                <Button color="primary" onPress={handleAccept}> Зөвшөөрөх </Button>
                <Button color="secondary" onPress={handleCancel}> Татгалзах </Button>
                <Button color="default" onPress={handlePDFDownload}> PDF татах </Button>
            </div>


            
        </div>
    )
}