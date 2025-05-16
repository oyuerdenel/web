"use client"

import Separator from "@/components/atom/separator";
import AccountSelect from "../account-select";
import { ReactNode, useCallback, useEffect, useState } from "react";
import {
    Account,
    CountryItem,
    CountryResponse,
    SwiftFee,
    SwiftFeeResponse,
} from "@/lib/data/types";
import {
    Checkbox,
    Image,
    type Selection,
    SelectItem,
    Select,
    SelectProps,
} from "@heroui/react";
import { useTranslations } from "next-intl";
import { SwiftFormData, SwiftFormSchema, SwiftFormStepTwoData, SwiftFormStepTwoSchema } from "@/types/transfer";
import { Input, CurrencySelect, SubmitButton, Button } from "@/components/atom";
import SubtitledData from "@/components/atom/subtitle-data";
import { LuArrowDown } from "react-icons/lu";
import { fetchCountry, fetchFees } from "@/actions/transfer/swift";
import { processResponse } from "@/lib/utils";
import CollapsibleTriggered, { OnOpenChanged } from "@/components/molecules/collapsible-triggered";
import z from 'zod';

const initialFormData = {
    receiversName: '',
    receiversAddress: '',
    bankCode: '',
    bankBranch: '',
    country: '',
    feeMethod: 0,
    intermediary_bank_name: '',
    intermediary_bank_address: '',
    intermediary_swift_code: '',
    intermediary_bank_code: '',
    intermediary_bank_accNumber: '',
};
function StepTwo({ nextStep, prevStep }: {
    nextStep: () => void,
    prevStep: () => void
}) {
    const t = useTranslations("transfer");
    const [selectedAcct, setSelectedAcct] = useState(
        undefined as Account | undefined
    );

    const [formData, setFormData] = useState(initialFormData);
    const [errors, setErrors] = useState<ZodError[] | undefined>(undefined);
    const [countrySelected, setCountrySelected] = useState(undefined as CountryItem | undefined);
    const [selectedKeys, setSelected] = useState(new Set([] as number[]));
    const [feeSelected, setFeeSelected] = useState(undefined as SwiftFee | undefined);
    const [fees, setFees] = useState([] as SwiftFee[]);
    const subData1Style = { container: "border rounded-md border-default py-xs px-md flex-1" };
    const [countries, setCountries] = useState(undefined as CountryItem[] | undefined);
    useEffect(() => {
        fetchCountry().then((rsp) => {
            var response = processResponse(rsp) as CountryResponse;
            setCountries(response.country_list);
            console.log("")
        });
        fetchFees().then((response) => {
            var fee = processResponse(response) as SwiftFeeResponse;
            setFees(fee.charge_types);
        });
    }, []);

    const requiredFields = Object.entries(SwiftFormStepTwoSchema.shape.formData.shape)
        .filter(([_, schema]) => !("isOptional" in schema && schema.isOptional()))
        .map(([key]) => key as keyof SwiftFormStepTwoData["formData"]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        const parsedValue = type === "number" ? (value === "" ? undefined : Number(value)) : value;
        setFormData(prevData => ({
            ...prevData,
            [name]: parsedValue,
        }));

        if (requiredFields.includes(name as keyof SwiftFormStepTwoData["formData"])) {
            setErrors(prevErrors =>
                removeError(name as keyof SwiftFormStepTwoData["formData"], parsedValue, prevErrors)
            );
        }

    };
    const handleCountryChange = useCallback(
        (keys: Selection, name: keyof SwiftFormStepTwoData["formData"]) => {
            if (keys instanceof Set) {
                const values = Array.from(keys.values()) as string[];
                console.log("country:", values);
                console.log("length:", values.length)
                if (values.length > 0) {
                    const foundCountry = countries?.find((a) => String(a.code) === values[0]);
                    console.log("foundCountry", foundCountry)
                    if (!foundCountry) return;
                    setCountrySelected(foundCountry);

                    setFormData((prev) => ({
                        ...prev,
                        country: foundCountry.name,
                    }));
                    setErrors((prevErrors) =>
                        removeError(name, foundCountry.name, prevErrors)
                    );
                }
                setSelected(keys as Set<number>);
            }
        },
        [countries]
    );
    const handleFeeChange = useCallback(
        (keys: Selection, name: keyof SwiftFormStepTwoData["formData"]) => {
            if (keys instanceof Set) {
                const values = Array.from(keys.values()) as string[];
                if (values.length > 0) {
                    const foundFee = fees?.find((a) => String(a.charge_id) === values[0]);
                    if (!foundFee) return;
                    setFeeSelected(foundFee);

                    setFormData((prev) => ({
                        ...prev,
                        feeMethod: foundFee.charge_id,
                    }));
                    setErrors((prevErrors) =>
                        removeError(name, foundFee.charge_id, prevErrors)
                    );
                }
                setSelected(keys as Set<number>);
            }
        },
        [fees]
    );

    const handleOnPress = () => {

        console.log("formData:", JSON.parse(JSON.stringify(formData)));
        const parse = SwiftFormStepTwoSchema.safeParse({
            formData: {
                ...formData,

            }
        });
        if (!parse.success) {
            console.log("Form validation failed:", parse.error.errors);
            setErrors(parse.error.errors as ZodError[])
        }
        else {
            nextStep();
        }
    }

    // const handleIntermediaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //   const {name, value} = e.target;
    //   setFormData(prevData =>({
    //     ...prevData,
    //     [name]: value,
    //   }));
    // }

    return (
        <>
            <h2 className="uppercase">{t("receiver")}</h2>
            <Input
                isRequired
                name="receiversName"
                label={t("receivers-name")}
                placeholder=" "
                onChange={handleChange}
                value={formData.receiversName}
                autoComplete="off"
                isInvalid={!!getError('formData', 'receiversName', errors)}
                errorMessage={
                    getError('formData', 'receiversName', errors)
                        ? t("receiver-name-required")
                        : undefined
                }
            />
            <Input
                isRequired
                name="receiversAddress"
                label={t("receivers-address")}
                placeholder=" "
                onChange={handleChange}
                value={formData.receiversAddress}
                autoComplete="off"
                isInvalid={!!getError('formData', 'receiversAddress', errors)}
                errorMessage={
                    getError('formData', 'receiversAddress', errors)
                        ? t("receiver-address-required")
                        : undefined
                }
            />
            <Select
                isRequired
                name="country"
                placeholder={t("choose")}
                aria-label={`select account`}
                classNames={{
                    trigger: "bg-content2 w-352 min-w-[352px]",
                }}
                // selectedKeys={countrySelected
                //   ? new Set([countrySelected.name] as string[])
                //   : []}
                selectorIcon={<LuArrowDown size={"1rem"} />}
                isLoading={!countries}
                onSelectionChange={(keys) => handleCountryChange(keys, "country")}
                isInvalid={!!getError('formData', 'country', errors)}
                errorMessage={
                    getError('formData', 'country', errors)
                        ? t("country-code-required")
                        : undefined
                }
            >
                {Array.isArray(countries) && countries.length > 0 ? (
                    countries.map((item) => (
                        <SelectItem key={item.code}>{item.name}</SelectItem>
                    ))
                ) : []}

            </Select>
            <Separator className="my-xs" />
            <h6 className="text-primary-400 text-sm">{t("fill-it-out")}</h6>
            <div className="flex w-full flex-wrap md:flex-nowrap mb-6 md:mb-0 gap-4">
                <Input
                    classNames={{
                        inputWrapper: "bg-white border-gray-300 border-1 hover:bg-white focus-within:bg-white transition-colors",
                    }}
                    name="bankCode"
                    label={t("bank-code")}
                    placeholder=" "
                    onChange={handleChange}
                    value={formData.bankCode}
                    autoComplete="off"
                />
                <Input
                    classNames={{
                        inputWrapper: "bg-white border-gray-300 border-1 hover:bg-white focus-within:bg-white transition-colors",
                    }}
                    name="bankBranch"
                    label={t("bank-branch")}
                    placeholder=" "
                    onChange={handleChange}
                    value={formData.bankBranch}
                    autoComplete="off"
                />
            </div>
            <Separator className="my-xs" />
            <h2 className="uppercase">{t("fee-method")}</h2>
            <Select
                isRequired
                name="feeMethod"
                value={formData.feeMethod}
                aria-label={`select account`}
                placeholder={t("choose")}
                // selectedKeys={feeSelected
                //   ? new Set([feeSelected.description] as string[])
                //   : []}
                classNames={{
                    trigger: "bg-content2 w-352 min-w-[352px]",
                }}
                isLoading={!fees}
                onSelectionChange={(keys) => handleFeeChange(keys, "feeMethod")}
                isInvalid={!!getError('formData', 'feeMethod', errors)}
                errorMessage={
                    getError('formData', 'feeMethod', errors)
                        ? t("fee-method-required")
                        : undefined
                }
            >
                {Array.isArray(fees) ? fees.map((fee) => (
                    <SelectItem key={fee.charge_id}>
                        {fee.description}
                    </SelectItem>
                )) : []}
            </Select>
            <Separator className="my-xs" />
            <h2 className="uppercase">{t("intermediary-bank-information")}</h2>
            <CollapsibleTriggered
                trigger={(handleOpenChange: OnOpenChanged) => (
                    <Checkbox
                        value="1"
                        name="saveTemplate"
                        onValueChange={handleOpenChange}
                        color="default"
                    >
                        {t("use-intermediary-bank")}
                    </Checkbox>
                )}
            >
                <div className="flex flex-col gap-sm">
                    <Input
                        name="intermediary_bank_name"
                        placeholder=" "
                        label={t("bank-name")}
                        autoComplete="off"
                        value={formData.intermediary_bank_name}
                        onChange={handleChange}
                    />
                    <Input
                        name="intermediary_bank_address"
                        placeholder=" "
                        label={t("bank-address")}
                        autoComplete="off"
                        value={formData.intermediary_bank_address}
                        onChange={handleChange}
                    />
                    <Input
                        name="intermediary_swift_code"
                        placeholder=" "
                        label={t("swift-code")}
                        autoComplete="off"
                        value={formData.intermediary_swift_code}
                        onChange={handleChange}
                    />
                    <Input
                        name="intermediary_bank_code"
                        placeholder=" "
                        label={t("bank-code")}
                        autoComplete="off"
                        value={formData.intermediary_bank_code}
                        onChange={handleChange}
                    />
                    <Input
                        name="intermediary_bank_accNumber"
                        placeholder=" "
                        label={t("bank-account-number")}
                        autoComplete="off"
                        value={formData.intermediary_bank_accNumber}
                        onChange={handleChange}
                    />
                </div>
            </CollapsibleTriggered>
            {/* <button onClick={prevStep}>Back</button>
            <button onClick={nextStep}>Next</button> */}
            <div className="flex flex-row gap-sm">
                <Button onPress={prevStep}>{t("back-step")}</Button>
                <Button className="flex-1" color="primary" onPress={handleOnPress}>{t("next")}</Button>
            </div>
        </>
    );
}

export default StepTwo;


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
    name: keyof SwiftFormStepTwoData["formData"],
    value: any,
    errors: ZodError[] | undefined
): ZodError[] | undefined {
    // formData дотроос зөвхөн нэг талбарын схемийг салгаж авна
    const fieldSchema = z.object({
        formData: z.object({
            [name]: SwiftFormStepTwoSchema.shape.formData.shape[name as keyof typeof SwiftFormStepTwoSchema.shape.formData.shape],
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