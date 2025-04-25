import { Account } from "@/lib/data/types";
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
  fromAmount : z.number().positive({message: 'Тэгээс их дүн оруулна уу',}),
  toAmount : z.number().positive({message: 'Тэгээс их дүн оруулна уу',}),
  fromRate : z.number().positive({message: 'Тэгээс их дүн оруулна уу',}),
  toRate : z.number().positive({message: 'Тэгээс их дүн оруулна уу',}),
  description : z.string().min(1, { message: 'Заавал бөглөнө үү' }),
  custPhone : z.string().regex(/^\d{8}$/, { message: 'Утасны дугаар 8 оронтой байх ёстой' }),
  fromAccount : z.custom<Account>((val) => !!val, {message: "Заавал бөглөнө үү"}),
  toAccount : z.string().regex(/^[A-Z]{2}[0-9]{18}$/, { message: "IBAN буруу байна" }),
});

export type TicketFormData = z.infer<typeof TicketFormSchema>;