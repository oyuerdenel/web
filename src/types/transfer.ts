import { DbsCountryCode } from "@/lib/data/consts";
import { Account } from "@/lib/data/types";
import { bogdRegex, confirmIban } from "@/lib/utils";
import { z } from "zod";

export const TransactionFormSchema = z.object({
  account: z.string().min(1),
  bank: z.string(),
  bankLogoUrl: z.optional(z.string().nullable()),
  bankName: z.optional(z.string().nullable()),
  bankId: z.string().min(5),
  accountNo: z
    .string()
    .min(3, { message: "required-iban" })
    .refine((val) => confirmIban(val), { message: "invalid-iban" }),
  accountName: z.string().min(4),
  acctUnmaskedName: z.string().min(4),
  amount: z.number().gt(0),
  currency: z.string().min(3).max(3),
  description: z.optional(z.string().nullable()),

  fee: z.optional(z.string().nullable()),

  savePayee: z.boolean().nullable(),
  payeeName: z.optional(z.string().nullable()),

  saveTemplate: z.boolean().nullable(),
  templateName: z.optional(z.string().nullable()),
})
.refine(
  (data) => data.account !== data.accountNo,
  {
    message: "same-account",
    path: ["accountNo"],
  }
);

export type TransactionFormData = z.infer<typeof TransactionFormSchema>;

export const TransactionConfirmSchema = z.object({
  otp: z.optional(z.string().nullable()),
  password: z.optional(z.string().nullable()),
  transactionFormData: TransactionFormSchema,
});

export type TransactionConfirm = z.infer<typeof TransactionConfirmSchema>;

export const TicketFormSchema = (availableBalance?: number) =>
  z.object({
    fromAmount: z.number().positive(),
    balance:
      availableBalance !== undefined
        ? z.number().refine((val) => val <= availableBalance)
        : z.number(),
    toAmount: z.number().positive(),
    fromRate: z.number().positive(),
    toRate: z.number().positive(),
    custPhone: z.string().regex(/^\d{8}$/),
    fromAccount: z.custom<Account>((val) => !!val),
    bank: z.string().regex(bogdRegex),
    toAccount: z.string().refine(confirmIban),
  });

export type TicketFormData = z.infer<ReturnType<typeof TicketFormSchema>>;
export const DbsFormBaseSchema = () =>
  z.object({
    fromAccount: z.custom<Account>((val) => !!val),
    fromAmount: z.number().gt(0),
    toAmount: z.number().min(1, { message: "greater-than-1-amount" }),
    toCurrCode: z.string().regex(/^[A-Z]{3}$/),
    country: z.string().regex(/^[A-Z]{2}$/),
    swift: z.string().regex(/^[A-Za-z0-9]{8,11}$/),
    toAccountNumber: z.string().regex(/^[a-zA-Z0-9]{1,34}$/),
    toAccountName: z
      .string()
      .regex(/^[A-Za-z0-9\/\-\?\:\(\)\.\,\'\+\ ]{1,35}$/),
    address: z.string().min(1),
    toType: z.string(),
    recipientBankCode: z.string().optional(),
    purposeCode: z.string().optional(),
    description: z.string().min(1),
    nationality: z.string().optional(),
  });
export const DbsFormSchema = () =>
  DbsFormBaseSchema().superRefine((data, ctx) => {
    if (data.country === DbsCountryCode.GB) {
      if (!data.recipientBankCode || !/^\d{6}$/.test(data.recipientBankCode)) {
        ctx.addIssue({
          path: ["recipientBankCode"],
          code: z.ZodIssueCode.custom,
          message: "invalid-sort-code",
        });
      }
    }

    if (data.country === DbsCountryCode.US) {
      if (!data.recipientBankCode || !/^\d{9}$/.test(data.recipientBankCode)) {
        ctx.addIssue({
          path: ["recipientBankCode"],
          code: z.ZodIssueCode.custom,
          message: "invalid-routing-number",
        });
      }
    }
    if (data.country === DbsCountryCode.CN) {
      if (!data.purposeCode) {
        ctx.addIssue({
          path: ["purposeCode"],
          code: z.ZodIssueCode.custom,
          message: "invalid-purpose-сode",
        });
      }
    }
  });


export type DbsFormData = z.infer<ReturnType<typeof DbsFormSchema>>;

export const QuoteSchema = z
  .object({
    toCurrCode: z.string().min(1),
    fromAmount: z.number(),
    toAmount: z.number().min(0, { message: "greater-than-0-amount" }),
  })
  .refine((data) => !(data.fromAmount === 0 && data.toAmount === 0), {
    message: "required-fromAmount-toAmount",
    path: ["toAmount"],
  });

export const SwiftFormSchema = z.object({
  formData: z.object({
    senderAccount: z.string().trim().min(1, "Required"),
    sendersName: z.string().trim().min(1, "Required"),
    sendersAddress: z.string().trim().min(1, "Required"),
    bankName: z.string().trim().min(1, "Required"),
    bankAddress: z.string().trim().min(1, "Required"),
    swiftCode: z.number().min(1, "Required"),
    accountNo: z.number().min(1, "Required"),
    receiversName: z.string().trim().min(1, "Required"),
    receiversAddress: z.string().trim().min(1, "Required"),
    country: z.string().trim().min(1, "Required"),
    feeMethod: z.number().min(1, "Required"),
    transferAmount: z.number().positive(),
    fromCurrCode: z.string().trim().min(1, "Required"),
    transactionDate: z.string().trim().min(1, "Required"),
    transactionNote: z.string().trim().min(1, "Required"),
    generalPurpose: z.string().trim().min(1, "Required"),
    subPurpose: z.string().trim().min(1, "Required"),
  }),
});

export type SwiftFormData = z.infer<typeof SwiftFormSchema>;

export const SwiftFormStepOneSchema = z.object({
  formData: z.object({
    senderAccount: z.string().trim().min(1, "Required"),
    sendersName: z.string().trim().min(1, "Required"),
    sendersAddress: z.string().trim().min(1, "Required"),
    bankName: z.string().trim().min(1, "Required"),
    bankAddress: z.string().trim().min(1, "Required"),
    swiftCode: z.string().trim().min(1, "Required"),
    accountNo: z.string().trim().min(1, "Required"),
  }),
});

export type SwiftFormStepOneData = z.infer<typeof SwiftFormStepOneSchema>;

export const SwiftFormStepTwoSchema = z.object({
  formData: z.object({
    receiversName: z.string().trim().min(1, "Required"),
    receiversAddress: z.string().trim().min(1, "Required"),
    country: z.string().trim().min(1, "Required"),
    feeMethod: z.number().min(1, "Required"),
  }),
});

export type SwiftFormStepTwoData = z.infer<typeof SwiftFormStepTwoSchema>;

export const SwiftFormStepThreeSchema = z.object({
  formData: z.object({
    transferAmount: z.number().positive(),
    fromCurrCode: z.string().trim().min(1, "Required"),
    transactionDate: z.string().trim().min(1, "Required"),
    transactionNote: z.string().trim().min(1, "Required"),
    generalPurpose: z.string().trim().min(1, "Required"),
    subPurpose: z.string().trim().min(1, "Required"),
  }),
});

export type SwiftFormStepThreeData = z.infer<typeof SwiftFormStepThreeSchema>;
