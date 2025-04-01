import z from "zod";

const ibanRegex = /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/;

export const RowSchema = z.object({
  sender_iban: z.string().regex(ibanRegex, "Invalid IBAN format"),
  reciever_iban: z.string().regex(ibanRegex, "Invalid IBAN format"),
  reciever_name: z.string(),
  currency: z.string().length(3),
  description: z.optional(z.string().nullable()),
  amount: z.number(),
});

export type Row = z.infer<typeof RowSchema>;

export type BankId =
  | "380000"
  | "010000"
  | "040000"
  | "050000"
  | "150000"
  | "190000"
  | "210000"
  | "290000"
  | "300000"
  | "320000"
  | "330000"
  | "340000"
  | "360000"
  | "500000"
  | "510000"
  | "520000"
  | "900000"
  | "940000"
  | "950000";
