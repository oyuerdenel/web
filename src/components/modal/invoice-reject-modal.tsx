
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
import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Section from "../page/transfer-section";
import { Input } from "@/components/atom";
import { useCookies } from "react-cookie";

type RejectModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (password: string, otp?: string) => Promise<void>;
};

export default function RejectModal({ isOpen, onClose, onSubmit }: RejectModalProps) {
    const t = useTranslations("transfer");
    const t_invoice = useTranslations("paymentRequest");
    const [isLoading, setIsLoading] = useState(false);
    const [cookies] = useCookies(["isCorporate", "roles"]);

    const [errorMessage, setErrorMessage] = useState("" as string | undefined);
    const [otp, setOtp] = useState("");
    const [password, setPassword] = useState("");
    const [otpMessage, setOtpMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleBack = useCallback(() => {
        setPassword("");
        setOtp("");
        setErrorMessage("");

    }, []);

    const handleAction = async () => {
        setIsLoading(true);
        try {
            await onSubmit(password, otp);
        } finally {
            setIsLoading(false);
        }
    };
    const reset = () => {
        setOtpMessage("");
        setOtp("");
        setPassword("");
        setLoading(false);
        setErrorMessage("");
    }

    const handleModalClose = useCallback(() => {
        reset();
        onClose();
    }, [onClose]);

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleModalClose}
            size="md"

        // isDismissable={false}
        // hideCloseButton={true}
        >
            <ModalContent>
                <>
                    <ModalHeader>{t_invoice("reject-invoice")}</ModalHeader>
                    <ModalBody className="flex flex-col">
                        <div>{t_invoice("confirmation")}</div>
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
                            onPress={handleBack}
                            isDisabled={isLoading}
                        >
                            {t("back-step")}
                        </Button>
                        <Button
                            color="secondary"
                            onPress={handleAction}
                            isLoading={isLoading}
                        >
                            {t("reject")}
                        </Button>
                    </ModalFooter>
                </>
            </ModalContent>
        </Modal>
    );
}
