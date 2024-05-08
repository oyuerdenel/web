import { BANKS } from "@/global";
import z from "zod";

export const RowSchema = z.object({
  type: z.union([z.literal(1), z.literal(2)]), //1 - банк дотроо, 2 - банк хооронд
  senderAccount: z.union([z.string(), z.number()]),
  senderCurrency: z.string().length(3),
  recieverBank: z.enum(BANKS as [string, string, ...string[]]),
  recieverAccount: z.string(),
  recieverName: z.string(),
  recieverCurrency: z.string().length(3),
  description: z.optional(z.string().nullable()),
  importantAmount: z.union([z.literal(1), z.literal(2)]), // 1 - шилжүүлэгчийн валют, 2 - хүлээн авагчийн валют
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
