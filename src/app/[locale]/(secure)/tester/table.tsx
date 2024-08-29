"use client";
import * as React from "react";
import { FiCheckCircle } from "react-icons/fi";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@nextui-org/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button, CancelButton } from "@/components/atom";
import { APIS, callApi } from "@/lib/data/api.server";
import {
  ApiResponse,
  TransactionListResponse,
  TransactionsByType,
  TransferTransaction,
} from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { redirect } from "next/navigation";
import { ReactNode } from "react";
import { any } from "zod";
import Email from "next-auth/providers/email";

export type Type = {
  trans_id: string;
  amount: number;
  status: string;
  email: string;
  description: string;
};
export const columns: ColumnDef<Type>[] = [
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <div className="capitalize">{row.getValue("status")}</div>
    ),
  },
  {
    accessorKey: "email",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Email
        </Button>
      );
    },
    cell: ({ row }) => <div className="lowercase">{row.getValue("email")}</div>,
  },
  {
    accessorKey: "amount",
    header: () => <div className="text-right">Amount</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"));

      // Format the amount as a dollar amount
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount);

      return <div className="text-right font-medium">{formatted}</div>;
    },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => (
      <div className="capitalize">{row.getValue("description")}</div>
    ),
  },
  {
    accessorKey: "trg_acc_name",
    header: "Хүлээн авах дансны нэр",
    cell: ({ row }) => (
      <div className="capitalize">{row.getValue("trg_acc_name")}</div>
    ),
  },
  {
    accessorKey: "trg_acc",
    header: "Хүлээн авах данс",
    cell: ({ row }) => (
      <div className="capitalize">{row.getValue("trg_acc")}</div>
    ),
  },
  {
    accessorKey: "src_curr",
    header: "Валют",
    cell: ({ row }) => (
      <div className="capitalize">{row.getValue("src_curr")}</div>
    ),
  },
  {
    accessorKey: "trg_bank",
    header: "Хүлээн авах банк",
    cell: ({ row }) => (
      <div className="capitalize">{row.getValue("trg_bank")}</div>
    ),
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const payment = row.original;
    },
  },
];
export default function MyTable({
  transaction,
  children,
  hasSuccessful = false,
}: {
  transaction: TransactionsByType[];
  children?: ReactNode;
  hasSuccessful?: boolean;
}) {
  //console.log("a", transactions);
  var all = [
    {
      trans_id: "",
      amount: 316,
      status: "",
      email: "",
      description: "",
      trg_acc_name: "",
      trg_acc: "",
      src_curr: "",
      trg_bank: "",
    },
  ];
  console.log("trans", transaction);
  const data: Type[] = [];
  transaction.forEach((item: TransactionsByType) => {
    var element = {
      trans_id: "Monserrat44@gmail.com",
      amount: 837,
      status: "pending",
      email: "Monserrat44@gmail.com",
      description: "",
      trg_acc_name: "",
      trg_acc: "",
      src_curr: "",
      trg_bank: "d",
    };
    if (item.trans_type == 0) {
      element.email = item.trans_status;
      element.trans_id = item.trans_id;

      item.transactions.forEach((entryItem: TransferTransaction) => {
        element.amount = entryItem.amount;
        element.description = entryItem.description as string;
        element.trg_acc_name = entryItem.trg_acc_name as string;
        element.trg_acc = entryItem.trg_acc as string;
        element.src_curr = entryItem.src_curr as string;
        element.trg_bank = entryItem.trg_bank as string;
      });
      element.status = "pending";
      data.push(element);
    }
  });
  console.log("all", all);
  console.log("d", data);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });
  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter emails..."
          value={(table.getColumn("status")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("status")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="space-x-2">
          <Button
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
