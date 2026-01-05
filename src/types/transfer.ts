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
export const DbsFormBaseSchema = (availableBalance?: number) =>
  z.object({
    fromAccount: z
      .custom<Account>()
      .refine(Boolean, { message: "Илгээгчийн данс сонгоно уу" }),

    // balance:
    //   availableBalance !== undefined
    //     ? z.number().refine(val => val <= availableBalance, {
    //         message: "Үлдэгдэл хүрэлцэхгүй",
    //       })
    //     : z.number(),

    fromAmount: z.number().gt(0),
    recipientAmount: z.number().gt(0),

    recipientCurrCode: z.string().regex(/^[A-Z]{3}$/),
    country: z.string().regex(/^[A-Z]{2}$/),

    swift: z.string().regex(/^[A-Za-z0-9]{8,11}$/),
    recipientAccountNumber: z.string().regex(/^[a-zA-Z0-9]{1,34}$/),
    recipientAccountName: z.string().regex(
      /^[A-Za-z0-9\/\-\?\:\(\)\.\,\'\+\ ]{1,35}$/
    ),
    recipientAddress: z.string().min(1),
    recipientType: z.string(),

    beneBankRoutingCd: z.string().optional(),
    purposeCode: z.string().optional(),
    description: z.string().min(1),
  });
export const DbsFormSchema = (availableBalance?: number) =>
  DbsFormBaseSchema(availableBalance).superRefine((data, ctx) => {
    if (data.recipientCurrCode === "EUR" && data.country === "GB") {
      if (!data.beneBankRoutingCd || !/^\d{6}$/.test(data.beneBankRoutingCd)) {
        ctx.addIssue({
          path: ["beneBankRoutingCd"],
          code: z.ZodIssueCode.custom,
          message: "invalid-sortcode",
        });
      }
    }

    if (data.recipientCurrCode === "USD" && data.country === "US") {
      if (!data.beneBankRoutingCd || !/^\d{9}$/.test(data.beneBankRoutingCd)) {
        ctx.addIssue({
          path: ["beneBankRoutingCd"],
          code: z.ZodIssueCode.custom,
          message: "invalid-routing",
        });
      }
    }
    if (data.recipientCurrCode === "CNY" && data.country === "CN") {
      if (!data.purposeCode) {
        ctx.addIssue({
          path: ["purposeCode"],
          code: z.ZodIssueCode.custom,
          message: "invalid-purposeCode",
        });
      }
    }
  });


export type DbsFormData = z.infer<ReturnType<typeof DbsFormSchema>>;

export const QuoteSchema = z
  .object({
    recipientCurrCode: z.string().min(1),
    fromAmount: z.number(),
    recipientAmount: z.number(),
  })
  .refine(
    (data) => !(data.fromAmount === 0 && data.recipientAmount === 0),
    {
      message: "Илгээх эсвэл хүлээн авах дүнг оруулна уу",
      path: ["recipientAmount"],
    }
)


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
