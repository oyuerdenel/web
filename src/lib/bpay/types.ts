export type Invoice = {
  MerchantId: number;
  bills: Bill[];
  customerId: number;
  id: number;
  isOrg: null | boolean;
  paymentMethodId: number;
  paymentSubGroups: null | any[];
  providerMerchantId: string;
  statusId: number;
  total_amount: number;
  vatInfo: string;
  createdAt: string;
  updatedAt: string;
};

export type Payment = {
  id: number;
  name: string;
  code: string;
  totalAmount: number;
  providerId: number;
  bills: Bill[];
};

export type Bill = {
  id: number;
  billId: string;
  code: string;
  year: number;
  month: number;
  name: string;
  orgTypeId: number;
  orgName: string;
  providerId: number;
  statusId: number;
  billAmount: number;
  lossAmount: number;
  paidAmount: number;
  totalAmount: number;
};

export type SearchResult = {
  name: string;
  cid: string;
  address: string;
  count: number;
};

export type BpayResponse<type> = {
  responseCode: boolean;
  responseMsg: string;
  data: type;
};

export type BillGroupListResponse = {
  pagination: GroupBillPagination;
} & BpayResponse<BillGroup[]>;

export type GroupBillPagination = {
  current_page_no: number;
  total_pages: number;
  per_page: number;
  total_elements: number;
  sort: string;
  [key: string]: any; //indexable болгов
};

export type BillGroup = {
  id: number;
  name: string;
  customerId: number;
  createdAt: string;
  updatedAt: string;
};
