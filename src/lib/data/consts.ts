
export const TicketHistoryStatus = {
    COMPLETED : "COMPLETED",
    CANCELLED: "CANCELLED",
    OPEN : "OPEN",
};
export type TicketHistoryStatusType = typeof TicketHistoryStatus[keyof typeof TicketHistoryStatus];
