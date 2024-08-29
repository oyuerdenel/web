import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account } from "@/lib/data/types";
import { redirect } from "next/navigation";
import { fetchRecentStatements } from "@/actions/statement";
import { StatementRecentResponses } from "@/lib/data/types";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  getKeyValue,
} from "@nextui-org/react";

export default async function Page() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const t = await getTranslations("accounts");
  let accounts: StatementRecentResponses;
  try {
    accounts = processResponse(
      await fetchRecentStatements()
    ) as StatementRecentResponses;

    return (
      <div>
        <Table aria-label="Example table with dynamic content">
          <TableHeader>
            <TableRow>
              <TableCell>Zoey Lang</TableCell>
              <TableCell>Technical Lead</TableCell>
              <TableCell>Paused</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>data</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    );
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/login");
    } else {
      throw e;
    }
  }
}
