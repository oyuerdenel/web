import { authOptions } from "@/app/auth.config";
import { Session, getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { NextRequest } from "next/server";
import {
  AccountDetailResponse,
  ApiResponse,
  StatementResponse,
  Transaction,
} from "../data/types";
import Api from "../data/api.server";
import { AuthError } from ".";

const ACCOUNT_DETAIL_SEARCH_STRING_MN = "Дансны нэр";
const ACCOUNT_DETAIL_SEARCH_STRING_EN = "Account name";

export type PreparedExportData = {
  redirect?: string;
  transactions?: Transaction[];
  statementResponse?: StatementResponse;
  accountName?: string;
  session?: Session;
  account_no: string | null;
  start_date: string | null;
  end_date: string | null;
  tz?: string | null;
};
const prepExportData = async (
  req: NextRequest
): Promise<PreparedExportData> => {
  var redirect;
  const session = await getServerSession(authOptions);
  if (!session) {
    return {
      redirect: "/error?tMessage=unauthorized",
      account_no: "",
      start_date: "",
      end_date: "",
    };
  }

  const searchParams = req.nextUrl.searchParams;

  const account_no = searchParams.get("account_no");
  const start_date = searchParams.get("start_date");
  const end_date = searchParams.get("end_date");
  const tz = searchParams.get("tz");

  if (!start_date || !end_date || !account_no) {
    return {
      redirect: "/error?tMessage=not-enough-parameters",
      account_no,
      start_date,
      end_date,
    };
  }

  var accountDetailsRsp: ApiResponse<AccountDetailResponse> = {
    success: false,
    data: {} as AccountDetailResponse,
  };
  var statementRsp: ApiResponse<StatementResponse> = {
    success: false,
    data: {} as StatementResponse,
  };

  try {
    accountDetailsRsp = (await Api.getAccountDetails(
      account_no
    )) as ApiResponse<AccountDetailResponse>;

    statementRsp = (await Api.getStatementByRange(
      account_no,
      start_date,
      end_date
    )) as ApiResponse<StatementResponse>;
  } catch (e) {
    if (e instanceof AuthError) {
      return {
        redirect: "/error?tMessage=token-expired",
        account_no,
        start_date,
        end_date,
      };
    } else if (e instanceof Error) {
      return {
        redirect: "/error?message=" + e.message,
        account_no,
        start_date,
        end_date,
      };
    } else {
      return {
        redirect: "/error?message=" + e,
        account_no,
        start_date,
        end_date,
      };
    }
  }

  if (!statementRsp?.success)
    return {
      redirect: "/error?message=statementRsp?.message",
      account_no,
      start_date,
      end_date,
    };

  const transactions = statementRsp.data.transactions;

  if (!transactions || !Array.isArray(transactions) || transactions.length == 0)
    return {
      redirect: "/error?tMessage=no-transactions",
      account_no,
      start_date,
      end_date,
    };

  const accountName =
    accountDetailsRsp.data.details.find(
      (detail) =>
        detail.label === ACCOUNT_DETAIL_SEARCH_STRING_MN ||
        detail.label == ACCOUNT_DETAIL_SEARCH_STRING_EN
    )?.value ?? "";

  return {
    transactions,
    statementResponse: statementRsp.data,
    accountName,
    session,
    account_no,
    start_date,
    end_date,
    tz
  };
};

export { prepExportData };
