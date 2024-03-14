export type BogdResponse = {
  error?: string | null,
  code?: string,
  data?: any,
  message?: string
}

export type ApiObject = {
  path: string;
  isSecure?: boolean | null;
  method?: string,
  skipRefreshToken?: boolean
};