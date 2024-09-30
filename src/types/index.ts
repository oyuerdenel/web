export type BogdResponse<type> = {
  error?: string | null;
  code?: string;
  data: type;
  message?: string;
  doRefreshToken?: boolean;
};

export type ApiObject = {
  path: string;
  isSecure?: boolean | null;
  method?: string;
  skipRefreshToken?: boolean;
};

export type SidebarObject = {
  name: string;
  link: string;
  icon: string;
};

export type Transfer = {
  amount?: number;
  recipientBank?: string;
  recipientAccountNumber?: number | string;
  recipientAccountName?: string;
  recipientCurrency?: string;

  senderBank?: string;
  senderAccountNumber?: number | string;
  senderAccountName?: string;
  senderCurrency?: string;

  description?: string;
};
