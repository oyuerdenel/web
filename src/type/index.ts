export type BogdResponse<type> = {
  error?: string | null;
  code?: string;
  data?: type;
  message?: string;
};

export type ApiObject = {
  path: string;
  isSecure?: boolean | null;
  method?: string;
  skipRefreshToken?: boolean;
};

