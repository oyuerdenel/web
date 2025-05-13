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

export const TicketFormSchema = z.object({
  fromAmount : z.number().positive(),
  toAmount : z.number().positive(),
  fromRate : z.number().positive(),
  toRate : z.number().positive(),
  custPhone : z.string().regex(/^\d{8}$/),
  fromAccount : z.custom<Account>((val) => !!val),
  bank: z.string().regex(bogdRegex),
  toAccount : z.string().refine(confirmIban)
});

export type TicketFormData = z.infer<typeof TicketFormSchema>;