[1mdiff --git a/src/components/page/transfer/corp-transactions/table-body.tsx b/src/components/page/transfer/corp-transactions/table-body.tsx[m
[1mindex 519963f..47d6325 100644[m
[1m--- a/src/components/page/transfer/corp-transactions/table-body.tsx[m
[1m+++ b/src/components/page/transfer/corp-transactions/table-body.tsx[m
[36m@@ -2,6 +2,7 @@[m [mimport { TransactionsByType } from "@/lib/data/types";[m
 import { TableBody, TableCell, TableRow } from "@/components/ui/table";[m
 import { Fragment } from "react";[m
 import TransactionRow from "./trans-row";[m
[32m+[m[32mimport WithTranslations from "@/components/atom/with-translations";[m
 [m
 const lodash = require("lodash");[m
 [m
[36m@@ -16,6 +17,8 @@[m [mexport default function TransactionsBody({[m
 [m
   const groupedData: [] = lodash.groupBy(children, "date");[m
 [m
[32m+[m[32m  const TransactionRowTranslated = WithTranslations(TransactionRow, ["transfer"]);[m
[32m+[m
   return ([m
     <TableBody>[m
       {Object.entries(groupedData).map([m
[36m@@ -27,7 +30,7 @@[m [mexport default function TransactionsBody({[m
               </TableCell>[m
             </TableRow>[m
             {transactions.map((txn) => ([m
[31m-              <TransactionRow key={txn.trans_id}>{txn}</TransactionRow>[m
[32m+[m[32m              <TransactionRowTranslated key={txn.trans_id}>{txn}</TransactionRowTranslated>[m
             ))}[m
           </Fragment>[m
         )[m
[1mdiff --git a/src/components/page/transfer/corp-transactions/trans-row.tsx b/src/components/page/transfer/corp-transactions/trans-row.tsx[m
[1mindex dcc3816..31272d6 100644[m
[1m--- a/src/components/page/transfer/corp-transactions/trans-row.tsx[m
[1m+++ b/src/components/page/transfer/corp-transactions/trans-row.tsx[m
[36m@@ -3,17 +3,18 @@[m [mimport { TableCell, TableRow } from "@/components/ui/table";[m
 [m
 import AccountData from "@/components/molecules/account-data";[m
 import { SensitivityMoneySpan } from "@/components/atom/money-span";[m
[31m-import Button from "@/components/atom/button";[m
[31m-[m
[31m-import { CiViewList } from "react-icons/ci";[m
[31m-import { useTranslations } from "next-intl";[m
[32m+[m[32mimport BulkTransactionCell from "./bulk-transactions-cell";[m
[32m+[m[32mimport WithTranslationsProvider from "@/components/atom/with-translations-provider";[m
 [m
 export default function TransactionRow({[m
   children,[m
 }: {[m
   children: TransactionsByType;[m
 }) {[m
[31m-  const t = useTranslations("transfer");[m
[32m+[m[32m  const BulkTransactionCellTranslated = WithTranslationsProvider(BulkTransactionCell, [[m
[32m+[m[32m    "transfer",[m
[32m+[m[32m    "global",[m
[32m+[m[32m  ]);[m
   const txn = children;[m
   return ([m
     <TableRow key={txn.trans_id}>[m
[36m@@ -32,13 +33,7 @@[m [mexport default function TransactionRow({[m
           </AccountData>[m
         )}[m
         {txn.transactions.length > 1 && ([m
[31m-          <Button variant="light" className="px-ssm py-sm -mx-ssm -my-sm">[m
[31m-            <DisplayTransactionsButton[m
[31m-              subtitle={`${txn.transactions.length} ${t("txns").toLowerCase()}`}[m
[31m-            >[m
[31m-              {t("bulk-transfer")}[m
[31m-            </DisplayTransactionsButton>[m
[31m-          </Button>[m
[32m+[m[32m          <BulkTransactionCellTranslated>{txn.transactions}</BulkTransactionCellTranslated>[m
         )}[m
       </TableCell>[m
       <TableCell>[m
[36m@@ -54,21 +49,3 @@[m [mexport default function TransactionRow({[m
     </TableRow>[m
   );[m
 }[m
[31m-[m
[31m-function DisplayTransactionsButton({[m
[31m-  children,[m
[31m-  subtitle,[m
[31m-}: {[m
[31m-  children: string;[m
[31m-  subtitle: string;[m
[31m-}) {[m
[31m-  return ([m
[31m-    <div className="flex flex-row items-center gap-sm">[m
[31m-      <CiViewList className="text-[1.5rem]" />[m
[31m-      <div className="flex flex-col items-start">[m
[31m-        <span>{children}</span>[m
[31m-        <span className="text-sm capitalize text-content6">{subtitle}</span>[m
[31m-      </div>[m
[31m-    </div>[m
[31m-  );[m
[31m-}[m
