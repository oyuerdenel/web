export interface ExchangeRate {
  rate_order: number,
  curr_code: string,
  mongolbank: number,
  cash_sell: number,
  cash_buy: number,
  trans_buy: number,
  trans_sell: number,
}

export type Device = {
  login_count: number,
  device_name: string,
  device_model: string,
  os_version: string,
  app_version?: string,
  last_used: string,
  ip_address: string,
  is_current: boolean,
  uuid: string
}
