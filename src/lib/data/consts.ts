
export const TicketHistoryStatus = {
    COMPLETED : "COMPLETED",
    CANCELLED: "CANCELLED",
    OPEN : "OPEN",
};
export type TicketHistoryStatusType = typeof TicketHistoryStatus[keyof typeof TicketHistoryStatus];

export const TicketHistoryBuySell = {
    BUY : "BUY",
    SELL: "SELL",
};
export type TicketHistoryBuySellType = typeof TicketHistoryBuySell[keyof typeof TicketHistoryBuySell];

export const TwoFaVerification = "TXN_PWD";
export type TwoFaVerificationType = typeof TwoFaVerification[keyof typeof TwoFaVerification];

export const DbsCountryCode = {
  CN: "CN",
  US: "US",
  GB: "GB",
};
export type DbsCountryCodeType = typeof DbsCountryCode[keyof typeof DbsCountryCode];

export const DbsOtpMethod  ={
    BSEND : "BSEND",
    PHONE : "PHONE",
}
export type DbsOtpMethodType = typeof DbsOtpMethod[keyof typeof DbsOtpMethod ];