import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account } from "@/lib/data/types";
import { redirect } from "next/navigation";
import { fetchStatements } from "@/actions/statement";
import { Statement,StatementRecentResponses } from "@/lib/data/types";
import {Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, getKeyValue} from "@nextui-org/react";

export default async function Page() {
  
  
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");

  const t = await getTranslations("accounts");
  let accounts: StatementRecentResponses;
  try {
    accounts = processResponse(await fetchStatements()) as StatementRecentResponses;
    
    return (
    //     <div>
    //         <Table aria-label="Example table with dynamic content">
    //             <TableHeader columns={columns}>
    //                 <TableCell>Zoey Lang</TableCell>
    //                 <TableCell>Technical Lead</TableCell>
    //                 <TableCell>Paused</TableCell>
    //             </TableHeader>
    //             <TableBody items={accounts.transactions}>
    //                 {(transaction) => (
    //                     <TableCell>Zoey Lang</TableCell>
    //                     <TableCell>Technical Lead</TableCell>
    //                     <TableCell>Paused</TableCell>
    //                 )}
    //             </TableBody>
    //         </Table>
    //   </div>
    );
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/");
    }
  }
}