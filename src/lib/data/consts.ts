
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

export const TwoFaVerification ={
    v_type: "TXN_PWD"
};
export type TwoFaVerificationType = typeof TwoFaVerification[keyof typeof TwoFaVerification];
