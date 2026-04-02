
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    Spinner,
    Alert
} from "@heroui/react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { HiOutlineXMark } from "react-icons/hi2";
import Section from "../transfer-section";
import SectionHeader from "../transfer/transfer-section-header";
import { Input } from "@/components/atom";
import { useCookies } from "react-cookie";
import { requestOtp } from "@/actions/security";
import { processResponse } from "@/lib/utils";
import { toast } from "sonner";

type RejectModalProps = {
    isOpen: boolean;
    onOpenChange: () => void;
    onSubmit: (password: string, otp?: string) => Promise<void>;
};

export default function RejectModal({ isOpen, onOpenChange, onSubmit }: RejectModalProps) {
    const t_invoice = useTranslations("paymentRequest");
    const [isLoading, setIsLoading] = useState(false);
    const t = useTranslations("transfer");
    const [cookies] = useCookies(["isCorporate", "roles"]);

    const [errorMessage, setErrorMessage] = useState("" as string | undefined);
    const [otp, setOtp] = useState("");
    const [password, setPassword] = useState("");
    const [otpMessage, setOtpMessage] = useState("");
    const [loading, setLoading] = useState(false);

     const clearInputs = () => {
        setPassword("");
        setOtp("");
        setErrorMessage("");
    };

    const handleAction = async () => {
        setIsLoading(true);
        try {
            await onSubmit(password, otp);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            size="md"
            isDismissable={false}
            hideCloseButton={true}
        >
            <ModalContent>
                {(onClose) => (
                    <>
                        <ModalHeader>{t_invoice("reject-invoice")}</ModalHeader>
                        <ModalBody className="flex flex-col">
                            <div > Та энэ нэхэмжлэхээс татгалзахдаа итгэлтэй байна уу?</div>
                            <Section>
                               
                                {loading && <Spinner />}
                                {!loading && !!otpMessage && (
                                    <Alert title={t("note").toUpperCase()}>{otpMessage}</Alert>
                                )}
                                {!loading && !!otpMessage && !cookies?.isCorporate && (
                                    <Input
                                        isRequired
                                        name="otp"
                                        label={t("otp")}
                                        labelPlacement="outside"
                                        placeholder="000000"
                                        value={otp}
                                        onValueChange={(value) => {
                                            setOtp(value);
                                        }}
                                    />
                                )}
                                <Input
                                    isDisabled={loading}
                                    isRequired
                                    aria-label="password"
                                    variant="bordered"
                                    color="primary"
                                    type="password"
                                    name="password"
                                    label={
                                        otpMessage && cookies?.isCorporate ? t("otp") : t("transfer-password")
                                    }
                                    value={otpMessage && cookies?.isCorporate ? otp : password}
                                    onValueChange={(value) => {
                                        if (otpMessage && cookies?.isCorporate) {
                                            setOtp(value);
                                        } else {
                                            setPassword(value);
                                        }
                                    }}
                                />
                            </Section>
                            {!!errorMessage && (
                                <span className="text-warning">{errorMessage}</span>
                            )}
                        </ModalBody>
                        <ModalFooter className="flex justify-center gap-2">
                            <Button
                                variant="flat"
                                onPress={() => {
                                    clearInputs(); 
                                    onClose();     
                                }}
                                
                                isDisabled={isLoading}
                            >
                                Болих
                            </Button>
                            <Button
                                color="secondary"
                                onPress={handleAction}
                                isLoading={isLoading}
                            >
                                Татгалзах
                            </Button>
                        </ModalFooter>
                    </>
                )}
            </ModalContent>
        </Modal>
    );
}
