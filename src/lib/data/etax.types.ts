import { ApiResponse } from "./types";

export type InvoiceData = {
  invoice_no: string;
  amount: number;
};

export type InvoicePaymentBody = {
  account_no: string;
  invoice_id: string;
  invoice_no: string; // JSON parsed InvoiceData[]
  password?: string;
};

export type PayInvoiceFunction = (
  body: InvoicePaymentBody
) => Promise<ApiResponse<any>>;
