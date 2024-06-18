export type BillResult = {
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
};

export type BillGroup = {
  id: number;
  name: string;
  customerId: number;
  createdAt: string;
  updatedAt: string;
};

export type Bill = {
  id: number;
  name: string;
};
