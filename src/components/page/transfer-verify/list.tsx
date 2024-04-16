import { Button, CancelButton } from "@/components/atom";
import { APIS, callApi } from "@/lib/data/api.server";
import {
  ApiResponse,
  TransactionListResponse,
  TransactionsByType,
} from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { redirect } from "next/navigation";
import TransactionVerification from "./transaction-verification";

export default async function List() {
  var verificationPendingTransactions: ApiResponse<TransactionListResponse>;
  try {
    verificationPendingTransactions = (await callApi(
      APIS.GET_TRANSACTIONS_LIST,
      { list_type: "VERIFY" }
    )) as ApiResponse<TransactionListResponse>;
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/?callbackUrl=/verify-transfer");
    } else {
      throw e;
    }
  }

  return verificationPendingTransactions.data?.list.map((type) => (
    <TransactionVerification key={type.trans_id} type={type} />
  ));
}
