"use client"

import Separator from "@/components/atom/separator";
import AccountSelect from "../account-select";
import { ReactNode, useCallback, useEffect, useState } from "react";
import {
    Account,
} from "@/lib/data/types";
import { useTranslations } from "next-intl";
import { SwiftFormData, SwiftFormSchema, SwiftFormStepOneData, SwiftFormStepOneSchema } from "@/types/transfer";
import { Input, CurrencySelect, SubmitButton, Button } from "@/components/atom";
import SubtitledData from "@/components/atom/subtitle-data";
import { getSession } from "next-auth/react";
const initialFormData = {
    senderAccount: '',
    sendersName: '',
    sendersPhone: '',
    sendersEmail: '',
    sendersAddress: '',
    bankName: '',
    bankAddress: '',
    swiftCode: '',
    accountNo: '',
};
import z from 'zod';

type StepOneProps = {
    // nextStep: (formData: SwiftFormData) => void; ashiglana
    nextStep: () => void;
    // data: SwiftFormData //ashiglana

};
//orj irsen parselsan data-gaa nemj butsaana =>  data

function StepOne({ nextStep }: StepOneProps) {
    const t = useTranslations("transfer");
    const [selectedAcct, setSelectedAcct] = useState(
        undefined as Account | undefined
    );
    const [formData, setFormData] = useState(initialFormData);

    const [errors, setErrors] = useState<ZodError[] | undefined>(undefined);
    const subData1Style = { container: "border rounded-md border-default py-xs px-md flex-1" };
    const [currentStep, setCurrentStep] = useState(1);


    useEffect(() => {
        getSession().then(session => {
            if (session?.user) {
                const { mobile, email } = session.user;

                setFormData((prev) => ({
                    ...prev,
                    ...(mobile && { sendersPhone: mobile }),
                    ...(email && { sendersEmail: email }),
                }));
            }
        });

    }, []);

    const handleOnPress = () => {

        // console.log("formData:", JSON.parse(JSON.stringify(formData)));
        const parse = SwiftFormStepOneSchema.safeParse({
            formData: {
                ...formData,

            }
        });
        if (!parse.success) {
            console.log("Form validation failed:", parse.error.errors);
            setErrors(parse.error.errors as ZodError[])
        }
        else {
            // nextStep(parse.data);  //datagaa damjuulnaaa
            nextStep();
        }
    }

    const handleAccountChange = useCallback((accts: Account[], name: keyof SwiftFormStepOneData["formData"]) => {
        if (accts.length > 0) {
            const selected = accts[0];
            console.log("selectedAcocunt", selected)
            setSelectedAcct(accts[0]);
            setFormData((prev) => ({
                ...prev,
                senderAccount: selected.account_iban,
            }));
            console.log("selectedAcocunt", selected.account_name)
            setErrors((prevErrors) =>
                removeError(name, selected.account_name, prevErrors)
            );
        }
        else setSelectedAcct(undefined);
    }, []);

    const requiredFields = Object.entries(SwiftFormStepOneSchema.shape.formData.shape)
        .filter(([_, schema]) => !("isOptional" in schema && schema.isOptional()))
        .map(([key]) => key as keyof SwiftFormStepOneData["formData"]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        const parsedValue = type === "number" ? (value === "" ? undefined : Number(value)) : value;
        setFormData(prevData => ({
            ...prevData,
            [name]: parsedValue,
        }));


        if (requiredFields.includes(name as keyof SwiftFormStepOneData["formData"])) {
            setErrors(prevErrors =>
                removeError(name as keyof SwiftFormStepOneData["formData"], parsedValue, prevErrors)
            );
        }

    };
    return (
        <>
            <h2 className="uppercase">{t("outgoing-account")}</h2>
            <div className="flex flex-row gap-sm">
                <AccountSelect
                    isRequired
                    aria-label={t("account")}
                    name="senderAccount"
                    // isInvalid = {!!getError('formData', 'sendersName', errors)}
                    // errorMessage={
                    //   getError('formData', 'sendersName', errors) ? t("choose-account") : undefined
                    // }
                    // onSelectionChange={(accts) => {
                    // setErrors(removeError("account", errors));
                    //if(accts.length > 0) setSelectedAcct(accts[0]);
                    // else setSelectedAcct(undefined)
                    // }}
                    // onSelectionChange={handleAccountChange}
                    selectedKeys={
                        selectedAcct
                            ? new Set([selectedAcct.account_no] as string[])
                            : []
                    }
                    onSelectionChange={(keys) => handleAccountChange(keys, "senderAccount")}
                    classNames={{
                        base: "grow",
                    }}
                />
            </div>
            <Separator className="my-xs" />
            <h2 className="uppercase">{t("senders-information")}</h2>
            <Input
                isRequired
                name="sendersName"
                label={t("senders-name")}
                placeholder=" "
                onChange={handleChange}
                value={formData.sendersName}
                autoComplete="off"
                isInvalid={!!getError('formData', 'sendersName', errors)}
                errorMessage={
                    getError('formData', 'sendersName', errors)
                        ? t("sender-name-required")
                        : undefined
                }
            />
            <div className="flex flex-col sm:flex-row items-start gap-sm">
                <SubtitledData reversed classNames={subData1Style} subtitle={t("senders-phone")}>{formData.sendersPhone}</SubtitledData>
                <input type="hidden" name="sendersPhone" value={formData.sendersPhone} />
                <SubtitledData reversed classNames={subData1Style} subtitle={t("senders-email")}>{formData.sendersEmail}</SubtitledData>
                <input type="hidden" name="sendersEmail" value={formData.sendersEmail} />
            </div>
            <Input
                isRequired
                name="sendersAddress"
                label={t("senders-address")}
                placeholder=" "
                onChange={handleChange}
                value={formData.sendersAddress}
                autoComplete="off"
                isInvalid={!!getError('formData', 'sendersAddress', errors)}
                errorMessage={
                    getError('formData', 'sendersAddress', errors)
                        ? t("sender-address-required")
                        : undefined
                }
            />
            <Separator className="my-xs" />
            <h2 className="uppercase">{t("receiver-bank-information")}</h2>
            <Input
                isRequired
                name="bankName"
                label={t("bank-name")}
                placeholder=" "
                onChange={handleChange}
                value={formData.bankName}
                autoComplete="off"
                isInvalid={!!getError('formData', 'bankName', errors)}
                errorMessage={
                    getError('formData', 'bankName', errors)
                        ? t("bank-name-required")
                        : undefined
                }
            />
            <Input
                isRequired
                name="bankAddress"
                label={t("bank-address")}
                placeholder=" "
                onChange={handleChange}
                value={formData.bankAddress}
                autoComplete="off"
                isInvalid={!!getError('formData', 'bankAddress', errors)}
                errorMessage={
                    getError('formData', 'bankAddress', errors)
                        ? t("bank-address-required")
                        : undefined
                }
            />
            <Input
                isRequired
                name="swiftCode"
                label={t("swift-code")}
                placeholder=" "
                onChange={handleChange}
                value={formData.swiftCode}
                autoComplete="off"
                isInvalid={!!getError('formData', 'swiftCode', errors)}
                errorMessage={
                    getError('formData', 'swiftCode', errors)
                        ? t("SWIFT-code-required")
                        : undefined
                }
            />
            <Input
                isRequired
                name="accountNo"
                label={t("account-no")}
                placeholder=" "
                onChange={handleChange}
                value={formData.accountNo}
                autoComplete="off"
                isInvalid={!!getError('formData', 'accountNo', errors)}
                errorMessage={
                    getError('formData', 'accountNo', errors)
                        ? t("account-number-required")
                        : undefined
                }
            />
            <div className="flex flex-row gap-sm">
                <Button className="flex-1" color="primary" onPress={handleOnPress}>{t("next")}</Button>
            </div>
        </>
    );
}

export default StepOne;


type ZodError = {
    code: string;
    minimum: number;
    type: string;
    inclusive: boolean;
    exact: boolean;
    message: string;
    path: string[];
};

function getError(name: string, subName: string, errors: ZodError[] | undefined) {
    if (!errors) return;
    return errors.find((error) =>
        JSON.stringify(error.path) === JSON.stringify([name, subName])
        // (error.path.indexOf(name) && error.path.indexOf(subName))> -1
    )
}
function removeError(
    name: keyof SwiftFormStepOneData["formData"],
    value: any,
    errors: ZodError[] | undefined
): ZodError[] | undefined {
    // formData дотроос зөвхөн нэг талбарын схемийг салгаж авна
    const fieldSchema = z.object({
        formData: z.object({
            [name]: SwiftFormStepOneSchema.shape.formData.shape[name as keyof typeof SwiftFormStepOneSchema.shape.formData.shape],
        }),
    });
    // зөвхөн тухайн талбарыг validate хийнэ
    const result = fieldSchema.safeParse({ formData: { [name]: value } });

    // Хэрэв алдаатай байвал өмнөх алдаануудыг өөрчлөхгүй буцаана
    if (!result.success) {
        return errors;
    }

    // Алдаа байхгүй бол тухайн талбартай холбоотой алдааг арилгана
    return errors?.filter(
        (error) => !(error.path[0] === "formData" && error.path[1] === name)
    );
}
