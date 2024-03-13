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

export type BogdResponse = {
  error?: string | null,
  code?: string,
  data?: any,
  message?: string
}