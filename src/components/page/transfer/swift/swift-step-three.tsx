"use client"

import Separator from "@/components/atom/separator";
import AccountSelect from "../account-select";
import { ReactNode, useCallback, useEffect, useState } from "react";
import {
    Account,
    PurposeItem,
    PurposeItemCode,
    SwiftPurposeCodeResponse,
    SwiftPurposeResponse,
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
import { SwiftFormData, SwiftFormSchema, SwiftFormStepThreeData, SwiftFormStepThreeSchema } from "@/types/transfer";
import { Input, CurrencySelect, SubmitButton, Button } from "@/components/atom";
import SubtitledData from "@/components/atom/subtitle-data";
import { getSession } from "next-auth/react";
import CollapsibleTriggered, { OnOpenChanged } from "@/components/molecules/collapsible-triggered";
import { LuArrowDown } from "react-icons/lu";
import { fetchPurpose, fetchPurposeCode } from "@/actions/transfer/swift";
import { processResponse } from "@/lib/utils";
import z from 'zod';

const initialFormData = {
    transferAmount: 0,
    transactionDate: '',
    transactionNote: '',
    generalPurpose: '',
    subPurpose: '',
    fromCurrCode: '',
};
function StepThree({prevStep, nextStep}:{
    prevStep: () => void,
    nextStep : () => void
}) {
    const t = useTranslations("transfer");
    const [selectedAcct, setSelectedAcct] = useState(
        undefined as Account | undefined
    );

    const [formData, setFormData] = useState(initialFormData);
    const [errors, setErrors] = useState<ZodError[] | undefined>(undefined);
    const [purpose, setPurpose] = useState([] as PurposeItem[]);
    const [purposeCode, setPurposeCode] = useState([] as PurposeItemCode[]);
    const [purposeSelected, setPurposeSelected] = useState(undefined as PurposeItem | undefined);
    const [selectedKeys, setSelected] = useState(new Set([] as number[]));
    const [purposeCodeSelected, setPurposeCodeSelected] = useState(undefined as PurposeItemCode | undefined);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        fetchPurpose().then((response) => {
            var purpose = processResponse(response) as SwiftPurposeResponse;
            setPurpose(purpose.purpose_list);
        });

    }, []);

    useEffect(() => {
        if (purposeSelected) {
            fetchPurposeCode(purposeSelected.id).then((resp: any) => {
                var purposeCode = processResponse(resp) as SwiftPurposeCodeResponse;
                setPurposeCode(purposeCode.purpose_list);
            });
        }
    }, [purposeSelected]);


    const requiredFields = Object.entries(SwiftFormStepThreeSchema.shape.formData.shape)
        .filter(([_, schema]) => !("isOptional" in schema && schema.isOptional()))
        .map(([key]) => key as keyof SwiftFormStepThreeData["formData"]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        const parsedValue = type === "number" ? (value === "" ? undefined : Number(value)) : value;
        setFormData(prevData => ({
            ...prevData,
            [name]: parsedValue,
        }));

        if (requiredFields.includes(name as keyof SwiftFormStepThreeData["formData"])) {
          setErrors(prevErrors =>
            removeError(name as keyof SwiftFormStepThreeData["formData"], parsedValue, prevErrors)
          );
        }

    };

    const handleSelectionFromCurrency = (value: Selection) => {
        if (value instanceof Set) {
            const temp_currency = Array.from(value)[0];
            setFormData((prev) => ({
                ...prev,
                fromCurrCode: String(temp_currency),
            }));
        }
    }
    const handlePurposeChange = useCallback(
        (keys: Selection, name: keyof SwiftFormStepThreeData["formData"]) => {
            if (keys instanceof Set) {
                const values = Array.from(keys.values()) as string[];
                if (values.length > 0) {
                    const foundPurpose = purpose.find((a) => String(a.id) === values[0]);
                    console.log("foundPurpose:", foundPurpose)
                    if (!foundPurpose) return;
                    setPurposeSelected(foundPurpose);

                    setFormData((prev) => ({
                        ...prev,
                        generalPurpose: String(foundPurpose.id),
                    }));
                      setErrors((prevErrors) =>
                        removeError(name, foundPurpose.name, prevErrors)
                      );
                }
                setSelected(keys as Set<number>);
            }
        },
        [purpose]
    );
    const handlePurposeCodeChange = useCallback(
        (keys: Selection, name: keyof SwiftFormStepThreeData["formData"]) => {
            if (keys instanceof Set) {
                const values = Array.from(keys.values()) as string[];
                if (values.length > 0) {
                    const foundPurposeCode = purposeCode.find((a) => String(a.id) === values[0]);
                    if (!foundPurposeCode) return;
                    setPurposeCodeSelected(foundPurposeCode);

                    setFormData((prev) => ({
                        ...prev,
                        subPurpose: String(foundPurposeCode.id),
                    }));
                      setErrors((prevErrors) =>
                        removeError(name, foundPurposeCode.name, prevErrors)
                      );
                }
                setSelected(keys as Set<number>);
            }
        },
        [purposeCode]
    );
    const handleOnPress = () => {
                
                console.log("formData:", JSON.parse(JSON.stringify(formData)));
                const parse = SwiftFormStepThreeSchema.safeParse({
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
                    // setIsOpen(true);
                    
                }
              }


    return (
        <>
            <h2 className="uppercase">{t("amount-note")}</h2>
            <div className="flex flex-row gap-sm">
                <Input
                    isRequired
                    name="transferAmount"
                    label={t("ticket.transfer-amount")}
                    placeholder="0.00"
                    onChange={handleChange}
                    value={formData.transferAmount.toString()}
                    autoComplete="off"
                    type="number"
                isInvalid={!!getError('formData', 'transferAmount', errors)}
                errorMessage={
                    getError('formData', 'transferAmount', errors)
                        ? t("transfer-amount-required")
                        : undefined
                }
                />
                <CurrencySelect
                    onSelectionChange={handleSelectionFromCurrency}
                    name="fromCurrCode"
                    classNames={{
                        base: "flex-none w-32",
                    }}
                />
            </div>
            <Input
                isRequired
                name="transactionDate"
                label={t("transaction-date")}
                placeholder=" "
                onChange={handleChange}
                value={formData.transactionDate}
                autoComplete="off"
                type="date"
                min={new Date().toISOString().split("T")[0]}
            isInvalid={!!getError('formData', 'transactionDate', errors)}
            errorMessage={
                getError('formData', 'transactionDate', errors)
                    ? t("transaction-date-required")
                    : undefined
            }
            />

            <Input
                name="transactionNote"
                label={t("transaction-note")}
                placeholder=" "
                onChange={handleChange}
                value={formData.transactionNote}
                autoComplete="off"
            isInvalid={!!getError('formData', 'transactionNote', errors)}
            errorMessage={
                getError('formData', 'transactionNote', errors)
                    ? t("transaction-note-required")
                    : undefined
            }
            />
            <Separator className="my-xs" />
            <h2 className="uppercase">{t("purpose")}</h2>
            <Select
                isRequired
                name="generalPurpose"
                aria-label={`select account`}
                placeholder={t("choose")}
                // selectedKeys={purposeSelected
                //   ? new Set([purposeSelected.name] as string[])
                //   : []}
                classNames={{
                    trigger: "bg-content2 w-352 min-w-[352px]",
                }}
                onSelectionChange={(keys) => handlePurposeChange(keys, "generalPurpose")}
                isLoading={!purpose}
            isInvalid={!!getError('formData', 'generalPurpose', errors)}
            errorMessage={
                getError('formData', 'generalPurpose', errors)
                    ? t("purpose-required")
                    : undefined
            }
            >
                {Array.isArray(purpose) ? purpose.map((item) => (
                    <SelectItem key={String(item.id)}>
                        {item.name}
                    </SelectItem>
                )) : []}
            </Select>
            <Select
                isRequired
                name="subPurpose"
                placeholder={t("choose")}
                aria-label={`select account`}
                // selectedKeys={purposeCodeSelected
                //   ? new Set([purposeCodeSelected.name] as string[])
                //   : []}
                isLoading={!purposeCode}
                classNames={{
                    trigger: "bg-content2 w-352 min-w-[352px]",
                }}
                selectorIcon={<LuArrowDown size={"1rem"} />}
                onSelectionChange={(keys) => handlePurposeCodeChange(keys, "subPurpose")}

            isInvalid={!!getError('formData', 'subPurpose', errors)}
            errorMessage={
                getError('formData', 'subPurpose', errors)
                    ? t("pursose-sub-required")
                    : undefined
            }
            >
                {Array.isArray(purposeCode)
                    ? purposeCode.map((code) => (
                        <SelectItem key={code.id}>{code.name}</SelectItem>
                    ))
                    : []}
            </Select>
            <CollapsibleTriggered
                trigger={(handleOpenChange: OnOpenChanged) => (
                    <Checkbox
                        value="1"
                        name="saveTemplate"
                        onValueChange={handleOpenChange}
                        color="default"
                    >
                        {t("save-transaction-template")}
                    </Checkbox>
                )}
            >
                <Input
                    name="template_name"
                    label={t("transaction-template-name")}
                    placeholder={t("name")}
                />
            </CollapsibleTriggered>
            <div className="flex flex-row gap-sm">
               
                <Button onPress={prevStep}>{t("back-step")}</Button>
                <Button
                    className="flex-1"
                    color="primary"
                    onPress={handleOnPress}
                >
                    {t("transfer")}
                </Button>
            </div>
            {/* <button onClick={nextStep}>Next</button> */}
        </>
    );
}

export default StepThree;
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
    name: keyof SwiftFormStepThreeData["formData"],
    value: any,
    errors: ZodError[] | undefined
  ): ZodError[] | undefined {
    // formData дотроос зөвхөн нэг талбарын схемийг салгаж авна
    const fieldSchema = z.object({
      formData: z.object({
        [name]: SwiftFormStepThreeSchema.shape.formData.shape[name as keyof typeof SwiftFormStepThreeSchema.shape.formData.shape],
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