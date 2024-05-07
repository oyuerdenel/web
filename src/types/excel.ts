import z from "zod";

export type Row = {
  type: 1 | 2; //1 - банк дотроо, 2 - банк хооронд
  senderAccount: string;
  senderCurrency: string;
  recieverBank: BankId;
  recieverAccount: string;
  recieverName: string;
  recieverCurrency: string;
  description: string;
  importantAmount: 1 | 2; // 1 - шилжүүлэгчийн валют, 2 - хүлээн авагчийн валют
  amount: number;
};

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
