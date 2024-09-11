import { fetchStatements } from "@/actions/statement";
import {
  StatementRequestBody,
  StatementResponse,
} from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import TransactionsTable from "./transactions-table";

type ModifiedStatementResponse = StatementResponse & {groupedData: [] };
const initialValues: StatementRequestBody = {
  account_no: "",
  start_date: new Date(Date.now()).toISOString().substring(0, 10),
  end_date: new Date(Date.now()).toISOString().substring(0, 10),
  page: 1,
  page_size: 25,
  total_page: 1,
};
export default async function StatementTable({
  searchParams,
  onFetchedData = () => {},
}: {
  searchParams: StatementRequestBody;
  onFetchedData?: (totalPages: number) => void;
}) {
  const t = await getTranslations("statement");
  searchParams = { ...initialValues, ...searchParams };
  searchParams.page = Number(searchParams.page).valueOf();
  searchParams.total_page = Number(searchParams.total_page).valueOf();
  searchParams.page_size = Number(searchParams.page_size).valueOf();

  var statement_list: ModifiedStatementResponse | undefined = undefined;
  try {
    statement_list = processResponse(
      await fetchStatements(searchParams)
    ) as ModifiedStatementResponse;
    searchParams.total_page = statement_list.total_pages;
    onFetchedData(statement_list.total_pages);
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/login");
    } else {
      throw e;
    }
  }

  if (!statement_list) return null;
  return (
    <div className="min-h-32 shrink-0 border rounded border-content3 mt-sm whitespace-nowrap overflow-x-auto">
      <TransactionsTable transactionsResponse={statement_list} className="min-w-[65.625rem]"/>
    </div>
  );
}