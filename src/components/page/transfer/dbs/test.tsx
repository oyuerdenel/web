"use client"
import { CurrencySelect, Input, SubmitButton } from "@/components/atom";
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react";
import { z, ZodIssue } from "zod";
import { DbsFormBaseSchema, DbsFormData, DbsFormSchema } from "@/types/transfer";
export default function Test(){
    const t = useTranslations("transfer");
    const [availBalance, setAvailBalance] = useState(0);
    const [swift, setSwift] = useState("" as string);
    const [errors, setErrors] = useState<ZodIssue[] | undefined>(undefined);
    const handleOnPress = () => {
        console.log("data:", swift)
        const parse = DbsFormSchema(availBalance).safeParse({
            // balance:fromAmount,
            swift,
        });
        if (!parse.success) {
            setErrors(parse.error.errors as ZodIssue[])
        }
        else {
           console.log("No Error")
        }
    }
    return (
        <div className="p-md w-full max-w-[700px] rounded-lg flex flex-col gap-md">
            <Input
                isRequired
                className="col-span-3"
                name="swift"
                label={"SWIFT код:"}
                placeholder=" "
                type="text"
                onValueChange={(value) => {
                    const val = String(value);
                    setErrors(prevErrors => removeError("swift", val, prevErrors));
                    setSwift(val);
                }}
                value={swift}
                isInvalid={!!getError("swift", errors)}
                errorMessage={
                    getError("swift", errors)?.message
                        ? t(getError("swift", errors)!.message)
                        : undefined
                }
            />
            <SubmitButton
                color="primary"
                onPress={handleOnPress}
                >
                {t("transfer")}
            </SubmitButton>
        </div>
    )
}

const getError = (name: string, errors: ZodIssue[] | undefined) =>
  errors?.find(err => err.path.includes(name));

function removeError(
  name: keyof DbsFormData,
  value: any,
  prevErrors: ZodIssue[] | undefined,
  availableBalance?: number
): ZodIssue[] | undefined {
  const baseSchema = DbsFormBaseSchema(availableBalance);

  const fieldSchema = z.object({
    [name]: baseSchema.shape[name],
  });

  const result = fieldSchema.safeParse({ [name]: value });

  if (!result.success) {
    const issue = result.error.issues[0];
    const filtered = prevErrors?.filter(e => !e.path.includes(name as string)) ?? [];
    return [...filtered, issue];
  }
  return prevErrors?.filter(e => !e.path.includes(name as string));
}