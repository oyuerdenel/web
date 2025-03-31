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

export type PaymentResponseBody = {
  payments: Payment[];
};

export type Payment = {
  amount: string;
  txn_message: string;
  txn_success: boolean;
  year: string;
  invoice_no: string;
  asset_value: string;
  tax_type_name: string;
  txn_jrno: number;
  cust_acc: string;
};
