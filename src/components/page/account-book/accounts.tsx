"use client"

import { fetchTransactionPayees } from "@/actions/transfer"
import { useAuth } from "@/components/context/auth"
import { Table, TableBody, TableCell, TableHead, TableRow } from "@/components/ui/table"
import { Payee } from "@/lib/data/types"
import { AuthError } from "@/lib/utils"
import { processResponse } from "@/lib/utils/client"
import { BogdResponse } from "@/types"
import { useEffect, useState } from "react"
import { toast } from "sonner"

export default function Accounts({ }) {
  const [accounts, setAccounts] = useState([] as Payee[])
  const [loading, setLoading] = useState(false);
  const { onOpenAuthRequiredModal } = useAuth();
  useEffect(() => {
    (fetchTransactionPayees() as Promise<BogdResponse<Payee[]>>)
      .then((rsp) => {
        var payees = processResponse(rsp) as Payee[];
        setAccounts(payees);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transfer");
        } else {
          if (e instanceof Error) {
            toast.error(e.message);
          } else {
            toast.error(e as string);
          }
        }
      })
      .finally(() => {
        setLoading(false);
      });
  })
  return <Table>
    <TableHead>

    </TableHead>
    <TableBody>
      {accounts.map(acct => (<TableRow key={acct.payee_id}>
        <TableCell>{acct.payee_name}</TableCell>
      </TableRow>))}
    </TableBody>
  </Table>
}


