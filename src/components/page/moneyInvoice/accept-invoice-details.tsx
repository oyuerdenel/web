"use client";
import SubtitledData from "@/components/atom/subtitle-data";
import { Button } from "@heroui/react";
import RejectModal from "../../modal/invoice-reject-modal";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import InvoiceConfirmOtpIModal from "../../modal/invoice-confirm-modal";
import { rtpApprove, rtpReject, } from "@/actions/transfer/invoice";
import { ApiResponse } from "@/lib/data/types";
import { formatIban, processResponse } from "@/lib/utils";
import { toast } from "sonner";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import MoneySpan from "@/components/atom/money-span";
import InvoiceConfirmContent from "@/components/molecules/invoice/invoice-confirm-content";
import IbanSpan from "@/components/atom/iban-span";

type Props = {
    name: string;
    amount: number;
    timeLeft: React.ReactNode;
    bank: string;
    txnNo: number;
    account: string;
    recieverAccount: string;
    availableBalance?: number;
    onClick?: () => void;
    onActionConflict?: () => void;
};
export default function AcceptInvoiceDetails({
    name,
    amount,
    timeLeft,
    bank,
    txnNo,
    account,
    recieverAccount,
    availableBalance,
    onActionConflict

}: Props
) {
    const t = useTranslations("transfer");
    const t_invoice = useTranslations("paymentRequest");
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
    const [isAcceptModalOpen, setIsAcceptModalOpen] = useState(false);
    const inputStyle = { container: "border rounded-md border-default py-xs px-md flex-1 w-full bg-white" };
    const [successResponse, setSuccessResponse] = useState("");
    const [success, setSuccess] = useState(false);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [error, setError] = useState(undefined as string | undefined);

    const handleAccept = useCallback(() => setIsAcceptModalOpen(true), []);
    const handleReject = useCallback(() => setIsRejectModalOpen(true), []);
    const handleAcceptModalClose = useCallback(() => setIsAcceptModalOpen(false), []);
    const handleRejectModalClose = useCallback(() => setIsRejectModalOpen(false), []);

    const handleSend = async (password: string, otp?: string) => {
        const currentBalance = Number(availableBalance ?? 0);

        if (amount > currentBalance) {
            toast.error(`${t_invoice("insufficient-balance")} ${currentBalance}, "${t_invoice("amount")}" ${amount}`);
            return;
        }
        else {
            try {
                const authValue = password || otp;
                if (!authValue) throw new Error(t("enter-password-otp"));

                const rsp = await rtpApprove(authValue, txnNo);
                const response = processResponse(rsp) as ApiResponse<any>;
                setSuccessResponse(String(response.message));
                setSuccess(response.success);
                if (!response.success) setError(response.message);

            } catch (e) {
                setSuccess(false)
                setError(e instanceof Error ? e.message : String(e));
            }
            finally {
                setIsOpenResultModal(true);
            }
        }
    };

    const handleRejectSent = async (password: string, otp?: string) => {
        try {
            const authValue = password || otp;

            if (!authValue) throw new Error(t("enter-password-otp"));

            const rsp = await rtpReject(authValue, txnNo);
            const response = processResponse(rsp) as ApiResponse<any>;
            setSuccessResponse(String(response.message));
            setSuccess(response.success);
            setIsRejectModalOpen(true)

        } catch (e) {
            setSuccess(false);
            setError(e instanceof Error ? e.message : String(e));
        }
        finally {
            setIsOpenResultModal(true);
        }
    };
    const handleCloseResult = useCallback(() => {
        setIsOpenResultModal(false);
        if (success) {
            setIsAcceptModalOpen(false);
            setIsRejectModalOpen(false);
            onActionConflict?.();
        }
    }, [success, onActionConflict]);

    return (
        <div className="">
            <div className="grid grid-cols-3 gap-md">
                <SubtitledData reversed classNames={inputStyle} subtitle={t("outgoing-account")}>{formatIban(account)}</SubtitledData>
                <SubtitledData reversed classNames={inputStyle} subtitle={t_invoice("amount")}><MoneySpan>{amount}</MoneySpan></SubtitledData>
                <SubtitledData reversed classNames={inputStyle} subtitle={t_invoice("time-remaining")}>{timeLeft}</SubtitledData>
                <SubtitledData reversed classNames={inputStyle} subtitle={t("receivers-bank")}>{bank}</SubtitledData>
                <SubtitledData reversed classNames={inputStyle} subtitle={t("receivers-account")}>{formatIban(recieverAccount)}</SubtitledData>
                <SubtitledData reversed classNames={inputStyle} subtitle={t("receivers-account-name")}>{name}</SubtitledData>

                <div className="flex gap-3">
                    <Button
                        color="primary"
                        onPress={handleAccept}
                    >
                        {t("approve")}
                    </Button>
                    <Button
                        color="secondary"
                        variant="flat"
                        className="font-bold px-8"
                        onPress={handleReject}
                    >
                        {t("reject")}
                    </Button>
                </div>
            </div>
            <RejectModal
                isOpen={isRejectModalOpen}
                onClose={handleRejectModalClose}
                onSubmit={handleRejectSent}
            />
            <InvoiceConfirmOtpIModal
                isOpen={isAcceptModalOpen}
                onClose={handleAcceptModalClose}
                onSubmit={handleSend}>
                <InvoiceConfirmContent
                    fromAccount={account}
                    selectedBank={bank}
                    accountNo={recieverAccount}
                    accountName={name}
                    amount={amount}
                    timeLimit={timeLeft}
                />
            </InvoiceConfirmOtpIModal>

            <ResponseModal
                size="sm"
                isOpen={isOpenResultModal}
                success={success}
                onClose={handleCloseResult}
            >
                {success && (
                    <ResponseSuccess title={t("success")}>
                        {successResponse}
                    </ResponseSuccess>
                )}
                {!success && (
                    <ResponseFailed title={t("failed")}>{error}</ResponseFailed>
                )}
            </ResponseModal>
        </div>
    )
}