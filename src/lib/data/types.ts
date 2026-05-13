import { LoDashExplicitNumberArrayWrapper, StringToNumber } from "lodash";
import {
  TicketHistoryBuySellType,
  TicketHistoryStatusType,
  TwoFaVerificationType,
} from "./consts";

export interface ExchangeRate {
  rate_order: number;
  curr_code: string;
  mongolbank: number;
  cash_sell: number;
  cash_buy: number;
  trans_buy: number;
  trans_sell: number;
}

export type ApiResponse<type> = {
  success: boolean;
  message?: string;
  data: type;
  doRefreshToken?: boolean;
};

export type AccountDetailResponse = {
  details: AccountDetail[];
};

export type AccountDetail = {
  label: string;
  can_copy: boolean;
  value: string;
};

export type TransactionListResponse = {
  list: TransactionsByType[];
};

export type PayeeList = {
  payee_list: Payee[];
};

export type Payee = {
  notes: string;
  to_bank: string;
  to_cust_name: string;
  is_new: boolean;
  to_acc: string;
  payee_name: string;
  is_bankin: 1 | 0;
  payee_id: number;
};

export type EditPayeeRequestBody = {
  is_del?: 1 | 0;
  payee_name?: string;

  to_cust_name?: string;
  to_acc?: string;
  to_bank?: string;
  is_bankin?: 1 | 0;
  payee_id?: number;
};

export type TemplateList = {
  template_list: Template[];
};

export type Template = {
  template_name: string;
  curr_code: string;
  amount: number;
  to_bank: string;
  to_cust_name: string;
  logo_url: string;
  to_acc: string;
  from_acc: string;
  is_bankin: boolean;
  description: string;
  template_id: number;
};

export type EditTemplateBody = {
  is_del?: 0 | 1;
  template_name?: string;
  curr_code?: string;
  amount?: number;
  to_bank?: string;
  to_cust_name?: string;
  to_acc?: string;
  from_acc?: string;
  description?: string;
  template_id?: number;
};

export type PendingTransactionUpdateRequest = {
  trans_id: string;
  status: "verify" | "cancel";
};

export type TransactionsByType = {
  transactions: TransferTransaction[];
  trans_id: string;
  trans_type: number;
  trans_name: string | null;
  trans_status: string;
  created_user: string;
  created_date: string;
  completed_user: string | null;
  completed_date: string | null;
  approved_user_1: string | null;
  approved_date_1: string | null;
  approved_user_2: string | null;
  approved_date_2: string | null;
  date?: string | null;
  status?: number | undefined;
};

export const TransactionStatus = {
  PENDING: 0,
  COMPLETE: 1,
  PENDING_VERIFICATION: 2,
  PENDING_APPROVAL: 3,
  PENDING_SEND_APPROVAL: 4,
};

export type TransferTransaction = {
  id: number;
  amount: number;
  success: boolean;
  transType: number;
  invoiceNo: string | number | null;
  description: string | null;
  trans_id: string;
  is_bankin: boolean;
  src_acc: string;
  src_curr: string;
  trg_bank: string;
  trg_acc: string;
  trg_curr: string;
  trg_acc_name: string | null;
  imp_curr: number;
  run_date: string | null;
  return_msg: string | null;
};

export type CurrencyResponse = {
  curr_list: Currency[];
};

export type TransactionResponse = {
  trans_id: number;
};

export type CamIbanResponse = {
  acnt_name: string;
  masked_name: string;
  bic_code: string;
  acnt_code: string;
  iban_code: string;
};

export type IbanInfo = {
  bank?: Bank;
  account_no: string;
  account_name?: IbanAccountName;
}

export type IbanAccountName = {
  unmasked: string;
  masked: string;
};

export type CustomerNameResponse = {
  bank_code: string;
  curr_code: string;
  customer_name: string;
};
export type TransactionRequestBody = {
  password?: string | null;
  otp?: string;
  from_acc: string;
  to_acc: string;
  curr_code: string;
  amount: number;
  description: string;
  template_name?: string;
  save_payee?: 0 | 1;
  is_bankin?: 0 | 1;
};

export type TransactionDifferentBankRequestBody = TransactionRequestBody & {
  to_bank: string;
  to_cust_name: string;
  purpose?: string;
  type?: string;
};

export type InfoCategoryResponse = {
  const_list: object[];
};

export type CamSearchByAccountResponse = {
  acnt_name: string;
  masked_name: string;
};

export type BankListResponse = {
  bank_list: Bank[];
};

export type Bank = {
  accnum_patterns: string[];
  bank_code: string;
  logo_url: string;
  bank_name: string;
  bic_code: string;
  is_bogd: boolean;
};

export type DeviceListResponse = {
  device_list: Device[];
};

export type Device = {
  login_count: number;
  device_name: string;
  device_model: string;
  os_version: string;
  app_version?: string;
  last_used: string;
  ip_address: string;
  is_current: boolean;
  uuid: string;
};

export type LocationResponse = {
  loc_list: Location[];
};

export type Location = {
  bus_hours: string;
  address: string;
  phone: string;
  img_url: string;
  loc_code: string;
  latitude: number;
  loc_type: LocationType;
  loc_name: string;
  fax: string;
  email: string;
  longitude: number;
};
export type TicketRequestBody = {
  password?: string;
  from_acc: string;
  from_curr_code: string;
  from_amount: number;
  from_rate: number;
  to_acc: string;
  to_curr_code: string;
  to_amount: number;
  to_rate: number;
  description: string;
  cust_phone: string;
};
export type TicketHistoryResponse = {
  history: TicketHistory[];
};
export type TicketHistory = {
  deal_date: string;
  deal_code: string;
  status_name: string;
  description: string;
  buy_curr_code: string;
  buy_amount: number;
  buy_rate: number;
  expire_date: string;
  sell_curr_code: string;
  buy_acnt_code: string;
  sell_amount: number;
  sell_acnt_code: string;
  buy_sell: TicketHistoryBuySellType;
  sell_rate: number;
  status: TicketHistoryStatusType;
};

export type AccountListResponse = {
  total_balance: number;
  types: AccountTypeResponse[];
  total_payable: number;
  total_diff: number;
};

export type AccountTypeResponse = {
  accounts: Account[];
  order?: number;
  id?: number;
  name?: string;
  color_code?: string; //hex code
};


export type Currency = "MNT" | "USD" | "RUB" | "CNY" | "JPY" | string;

export type AccountType = "CA" | "BP";

export type LocationType = "BR" | "ATM" | string;

export const InvoiceStatus = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
  INVOICEREJ: "INVOICEREJ",
} as const;

export const InvoiceType = {
  RECEIVED: "RECEIVED",
  SENT: "SENT",
  HISTORY: "HISTORY",
} as const;

export const InvoiceDirection = {
  IN: "IN",
  OUT: "OUT",
} as const;

export const LocationTypes = {
  ATM: "ATM",
  BRANCH: "BR",
};

/*
AccountTypeResponse.id:
Current(20), // харилцах
@SerializedName("30")
Deposit(30),
@SerializedName("10")
Loan(10),
@SerializedName("69")
Credit(69),
@SerializedName("75")
Leasing(75),
@SerializedName("420")
CoOwner(420),
@SerializedName("410")
Closed(410),
@SerializedName("40")
BPoint(40);
*/

export type Account = {
  currency: Currency;
  balance: number;
  order: number;
  account_no: string;
  account_name: string;
  account_iban: string;
  account_type: string;
  prod_code: string;
  avail_balance: number;
  product_type: number;
  product_type_name: string;
  color_code: string; //hex 6char string
  can_transfer: boolean;
  get_loan_schedule: boolean;
  can_pay_loan: boolean;
  can_extend: boolean;
  bank_fees: BankFee[];
  bogd_fees: BankFee[];
  is_secure: boolean;
  is_default: boolean;
  get_category: boolean;
  get_statement: boolean;
  can_close: boolean;
  [key: string]: any; //indexable болгов
};

export type BankFee = {
  fee_curr_code: string;
  fee_name: string;
  fee_value: number;
  max_amount: number;
  min_amount: number;
};

export type StatementRequestBody = {
  start_date?: string;
  end_date?: string;
  account_no: string;
  type?: "all" | "income" | "expense" | string;
  minAmount?: number;
  maxAmount?: number;
  account?: string;
  description?: string;
  [key: string]: any; //indexable болгов
};

export type Transaction = {
  debit: number;
  credit: number;
  time: string;
  currency: string;
  date: string;
  order: number;
  txn_code: string;
  logo_url: string;
  terminal_name: string;
  can_get_email: string;
  category_id: number;
  category_name: string;
  acc_name: string;
  trans_id: number;
  jrno: string;
  acc_no: string;
  tofrom_acc_no: string;
  tofrom_acc_name: string;
  tofrom_bank_name: string;
  balance_before: number;
  balance_after: number;
  description: string;
};

export type StatementRecentResponses = {
  transactions: Transaction[];
};

export type StatementResponse = {
  end_date: string;
  total_balance_before: number;
  total_balance_after: number;
  transactions: Transaction[];
  start_date: string;
  income: number;
  rows: number;
  current_page: number;
  expenses: number;
};

export type ModifiedStatementResponse = StatementResponse & { groupedData: [] };

export type StateInvoice = {
  ref_num: string;
  tamount: number;
  craccount: string;
  craccountname: string;
  tmean: string;
  payee_id: string;
  payee_name: string;
  payer_reg: string;
  payer_name: string;
  payment_desc: string;
  payment_rel_id: string;
  payment_ref: string;
  payment_type: string;
  payment_rel_name: string;
};

export type EtaxAssetResponse = {
  invoices: EtaxInvoice[];
  invoice_id: string;
  details: EtaxDetail[];
};

export type EtaxInvoice = {
  amount: number;
  year: string;
  tax_type: string;
  invoice_no: string;
  sub_branch: string;
  fee: number;
  branch: string;
};

export type EtaxDetail = { label: string; value: string };

export type CountryResponse = {
  country_list: CountryItem[];
};

export type CountryItem = {
  code2: string;
  code: string;
  name: string;
  id: number;
};

export type SwiftPurposeResponse = {
  purpose_list: PurposeItem[];
};
export type SwiftPurposeCodeResponse = {
  purpose_list: PurposeItemCode[];
};
export type PurposeItem = {
  name: string;
  id: number;
};
export type PurposeItemCode = {
  name: string;
  id: number;
};
export type SwiftFeeResponse = {
  charge_types: SwiftFee[];
};

export type SwiftFee = {
  charge_id: number;
  description: string;
};

export type SendMoneySwiftRequestBody = {
  sender_phone?: string;
  curr_code?: string;
  ibank_swift?: string;
  rbank_swift?: string;
  purpose?: string;
  description?: string;
  sender_name?: string;
  ruser_address?: string;
  ibank_code?: string;
  rbank_name?: string;
  sender_email?: string;
  amount?: number;
  ruser_name?: string;
  ibank_address?: string;
  transfer_date?: string;
  rbank_address?: string;
  country_code?: string;
  sender_address?: string;
  charges?: number;
  rbank_branch?: string;
  ibank_name?: string;
  ibank_iban?: string;
  ruser_account?: string;
  sender_account?: string;
  rbank_code?: string;
  sub_purpose?: string;
};
export type QRCodeResponse = {
  secret_key: string;
  v_id: number;
  qr_code: string;
};

export type AuthOnRequestBody = {
  v_id: number;
  v_type: TwoFaVerificationType;
  v_code: string;
};

export type EnableResponse = {
  verified: boolean;
};

export type IsEnabled = "TXN_PWD" | null;

export type UserUpdateResponse = {
  verify_email: string;
  verify_phone: string;
};
export type UserInfoCodeVerificationResponse = {
  failed_count: number;
};
export type DbsAllRatesResponse = {
  response: DbsAllRates[];
};
export type DbsAllRates = {
  ccy_pair: string;
  id: number;
  ask: number;
  bid: number;
  created_at: number;
};
export type DbsCurrListResponse = DbsCurr[];
export type DbsCurr = {
  CCY: string;
  COMMISSION: number;
  COMMISSION_CURRENCY: string;
};
export type DbsQuoteRequest = {
  sendCurCode: string;
  sendTxnAmount: string;
  receiveCurCode: string;
  receiveTxnAmount: string;
};
export type DbsQuoteResponse = {
  Currency: string;
  txnAmount: number;
  limitAmount: number;
  limitCurCode: string;
};
export type DbsCountryRequest = {
  CCY: string;
};
export type DbsCountryResponse = DbsCountry[];
export type DbsCountry = {
  ID: number;
  CCY: string;
  COUNTRY_NAME1: string;
  CUT_OFF_TIME: string;
  COUNTRY_ISO2: string;
  COUNTRY_NAME2: string;
  CUR_CODE: string;
  COMMISSION: number;
  FEE: any;
};
export type DbsCheckReceiverRequest = {
  name: string;
  birthday: string;
};
export type DbsCheckReceiverJobId = {
  name_id: number;
};
export type DbsCheckReceiverStatusRequestResponse = {
  NAME_ID: number;
  NAME: string;
  BIRTHDAY: null;
  STATUS: string;
  REASON: string;
  CREATED_DATE: string;
  UPDATED_DATE: string;
  MESSAGE: null;
};
export type DbsCcyRequest = {
  CCY: string;
};
export type DbsRequest = {
  acntCode: string;
  remitAmt: string;
  remitCcy: string;
  beneBankCd: string;
  beneBankCtry: string;
  beneAcctNo: string;
  beneAcctName: string;
  beneAdr: string;
  beneTp: string;
  beneNationality: string;
  beneResSts: string;
  beneDOB: string;
  beneRel: string;
  beneGender: string;
  beneMsisdn: string;
  beneAcctTp: string;
  benePrxyVal: string;
  beneDistISO: string;
  beneBankRoutingCd: string;
  txnType: string;
  paymentDetails: string;
  pymtPurposeCode: string;
};
export type DbsResponse = {
  request: DbsResponseRequest;
  response: DbsResponseResponse;
  success: boolean;
};
type AddressLine = {
  adrLine: string;
};
export type DbsResponseRequest = {
  customerReference: string;
  orderingCustNm: string;
  orderingCustAdr: AddressLine[];
  orderingCustCtry: string;
  orderingCustGender: string;
  orderingCustDocTp: string;
  orderingCustDocNo: string;
  orderingCustDOB: string;
  orderingCustMsisdn: string;
  orderingCustTp: string;
  dbtrBankCdTp: string;
  dbtrBankCd: string;
  dbtrAcctNo: string;
  dbtrAcctCcy: string;
  dbtrAcctNm: string;
  dbtrCtryCd: string;
  dbtrTp: string;
  dbtrAdr: AddressLine[];
  remitAmt: string;
  remitCcy: string;
  fxContractRef: string;
  valueDate: string;
  chrgOption: string;
  beneAcctNo: string;
  beneAcctName: string;
  beneAdr: AddressLine[];
  beneTp: string;
  beneResSts: string | null;
  beneNationality: string;
  beneRel: string | null;
  beneMsisdn: string | null;
  beneAcctTp: string;
  benePrxyVal: string | null;
  beneDistISO: string | null;
  beneBankCdTp: string;
  beneBankCd: string;
  beneBankCtry: string;
  txnType: string | null;
  paymentDetails: string;
  pymtPurposeCode: string | null;
};
export type DbsResponseResponse = {
  header: DbsResponseHeader;
  requestHeader: DbsResponseHeader;
  body: DbsResponseBody;
};
export type DbsResponseHeader = {
  timeStamp: string;
  msgId: string;
  orgId: string;
  ctry: string;
  lang: string;
};
export type DbsResponseBody = {
  requestStatus: string;
  requestStatusDescription: string;
  responseType: string;
  msgRefId: string;
  customerReference: string;
  valueDate: string;
  txnDate: string;
  txnStatus: string;
  txnStatusDescription: string;
};
export type SendCodeResponse = {
  access_token: string;
  v_id: string;
};
export type DbsStatementResponse = DbsStatement[];
export type DbsStatement = {
  CREATED_AT: string;
  REMIT_AMT: number;
  REMIT_CCY: string;
  ACNT_CODE: string;
  BENE_BANK_CTRY: string;
  BENE_ACCT_NO: string;
  SHOW_RATE: number;
  TOTAL_AMOUNT: number;
  USD_SELL_RATE: number;
  COMMISSION: number;
  CUR_CODE: string;
  STATUS: string;
  DESCRIPTION: string;
};
export type DbsPurposeResponse = DbsPurpose[];
export type DbsPurpose = {
  parentName: string;
  details: Record<string, string>;
  parentName2: string;
  details2: Record<string, string>;
};

export type InvoiceReceivedResponse = {
  invoices: Invoices[];
};

export type Invoices = {
  from_curr: string;
  to_curr: string;
  amount: number;
  txn_no: number;
  txn_desc:string;
  to_acc: string;
  post_date: string;
  from_acc:string;
  currency:string;
  type:string;
  status :string;
};


export type InvoiceSentResponse = {
  invoices: Invoices[];
};
export type InvoiceHistoryResponse = {
  invoices: Invoices[];
};

export type RTPRequestBody = {
  password?:string;
  from_acc?: string;
  curr_code?: string;
  amount?: string;
  to_bank?: string;
  to_acc?: string;
  to_cust_name?: string;
  description?: string;
  purpose?: string;
};