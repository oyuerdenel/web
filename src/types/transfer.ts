import { Account } from "@/lib/data/types";
import { bogdRegex, confirmIban } from "@/lib/utils";
import { z } from "zod";

export const TransactionFormSchema = z.object({
  account: z.string().min(1),
  bankId: z.string().min(5),
  accountNo: z.string().min(8),
  accountName: z.string().min(4),
  acctUnmaskedName: z.string().min(4),
  amount: z.number().gt(0),
  currency: z.string().min(3).max(3),
  description: z.optional(z.string().nullable()),

  bank: z.string(),
  bankLogoUrl: z.optional(z.string().nullable()),
  bankName: z.optional(z.string().nullable()),
  fee: z.optional(z.string().nullable()),

  savePayee: z.boolean().nullable(),
  payeeName: z.optional(z.string().nullable()),

  saveTemplate: z.boolean().nullable(),
  templateName: z.optional(z.string().nullable()),
});

export type TransactionFormData = z.infer<typeof TransactionFormSchema>;

export const TransactionConfirmSchema = z.object({
  otp: z.optional(z.string().nullable()),
  password: z.string(),
  transactionFormData: TransactionFormSchema,
});

export type TransactionConfirm = z.infer<typeof TransactionConfirmSchema>;

export const TicketFormSchema = (
  availableBalance?: number) =>
  z.object({
    fromAmount: availableBalance !== undefined
      ? z.number()
          .positive({ message: "Amount must be greater than 0" })
          .refine(val => val <= availableBalance, {
            message: "Урьдчилсан үлдэгдэл хүрэлцэхгүй байна",
          })
      : z.number().positive({ message: "Amount must be greater than 0" }),
    toAmount: z.number().positive(),
    fromRate: z.number().positive(),
    toRate: z.number().positive(),
    custPhone: z.string().regex(/^\d{8}$/),
    fromAccount: z.custom<Account>((val) => !!val),
    bank: z.string().regex(bogdRegex),
    toAccount: z.string().refine(confirmIban),
});


export type TicketFormData = z.infer<ReturnType<typeof TicketFormSchema>>;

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
    generalPurpose:z.string().trim().min(1, "Required"),
    subPurpose:z.string().trim().min(1, "Required"),
  })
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
  })
});

export type SwiftFormStepOneData = z.infer<typeof SwiftFormStepOneSchema>;


export const SwiftFormStepTwoSchema = z.object({
  formData: z.object({
    receiversName: z.string().trim().min(1, "Required"),
    receiversAddress: z.string().trim().min(1, "Required"),
    country: z.string().trim().min(1, "Required"),
    feeMethod: z.number().min(1, "Required"),
  })
});

export type SwiftFormStepTwoData = z.infer<typeof SwiftFormStepTwoSchema>;

export const SwiftFormStepThreeSchema = z.object({
  formData: z.object({
    transferAmount: z.number().positive(),
    fromCurrCode: z.string().trim().min(1, "Required"),
    transactionDate: z.string().trim().min(1, "Required"),
    transactionNote: z.string().trim().min(1, "Required"),
    generalPurpose:z.string().trim().min(1, "Required"),
    subPurpose:z.string().trim().min(1, "Required"),
  })
});

export type SwiftFormStepThreeData = z.infer<typeof SwiftFormStepThreeSchema>;







