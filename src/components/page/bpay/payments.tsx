import { Bill, Payment } from "@/lib/bpay/types";
import { Checkbox } from "@nextui-org/react";
import {
  Table,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
  TableHeader,
} from "@/components/ui/table";
import React, { useState } from "react";

export default function Payments({ payments }: { payments: Payment[] }) {
  const formatter = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const [selected, setSelected] = useState([] as string[]);

  const handleSelectToggleAll = (isSelected: boolean) => {
    var temp = [...selected];
    if (!isSelected) {
      temp = [];
    } else {
      temp = ["all"];
      payments.forEach((p) => {
        temp.push(`p_${p.id}`);
        p.bills.forEach((b) => {
          temp.push(`b_${b.id}`);
        });
      });
    }
    setSelected(temp);
  };

  const handleTogglePayment = (payment: Payment) => {
    const indexPayment = selected.findIndex((s) => s == `p_${payment.id}`);
    const indexAll = selected.findIndex((s) => s == `all`);
    var hasAll = true;
    var removeIndices = indexAll > -1 ? [indexAll] : [];
    var temp = [...selected];
    if (indexPayment > -1) {
      removeIndices.push(indexPayment);
      payment.bills.forEach((b) => {
        var index = -1;
        if ((index = selected.findIndex((s) => s == `b_${b.id}`)) > -1) {
          removeIndices.push(index);
        }
      });
      hasAll = false;
    } else {
      temp.push(`p_${payment.id}`);
      var pAll = true;
      loop1: for (var i = 0; i < payments.length; i++) {
        for (var j = 0; j < payments[i].bills.length; j++) {
          if (!temp.find((s) => s == `b_${payments[i].bills[j].id}`)) {
            if (payments[i].id == payment.id)
              temp.push(`b_${payments[i].bills[j].id}`);
            else hasAll = false;
          }
        }
      }
    }

    removeIndices.sort();
    for (var i = removeIndices.length - 1; i >= 0; i--) {
      temp.splice(removeIndices[i], 1);
    }

    if (hasAll) {
      temp.push("all");
    }
    setSelected(temp);
  };

  const handleToggleBill = (bill: Bill) => {
    var temp = [...selected];

    const indexAll = temp.findIndex((s) => s == `all`);
    if (indexAll > -1) temp.splice(indexAll, 1);

    const indexBill = temp.findIndex((s) => s == `b_${bill.id}`);
    if (indexBill > -1) {
      temp.splice(indexBill, 1);
    } else {
      temp.push(`b_${bill.id}`);
    }

    var hasAll = true;
    var pIndex = -1;
    loop1: for (var i = 0; i < payments.length; i++) {
      for (var j = 0; j < payments[i].bills.length; j++) {
        if (payments[i].bills[j].id == bill.id) {
          pIndex = i;
        }
        if (!temp.find((s) => s == `b_${payments[i].bills[j].id}`)) {
          hasAll = false;
          if (pIndex > -1) {
            break loop1;
          }
        }
      }
    }

    var pAll = true;
    for (var i = 0; i < payments[pIndex].bills.length; i++) {
      if (!temp.find((s) => s == `b_${payments[pIndex].bills[i].id}`)) {
        pAll = false;
        break;
      }
    }
    var i = temp.findIndex((s) => s == `p_${payments[pIndex].id}`);
    if (!pAll && i > -1) {
      temp.splice(i, 1);
    } else if (pAll && i == -1) {
      temp.push(`p_${payments[pIndex].id}`);
    }

    if (hasAll) {
      temp.push("all");
    }
    setSelected(temp);
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pr-0 p-0">
            <Checkbox
              classNames={{
                wrapper: "m-0 p-0",
              }}
              onValueChange={handleSelectToggleAll}
              isSelected={!!selected.find((s) => s == `all`)}
              isIndeterminate={
                selected.length > 0 &&
                selected.findIndex((s) => s == "all") == -1
              }
            />
          </TableHead>
          <TableHead colSpan={2}>Нэр</TableHead>
          <TableHead>Хэрэглэгчийн нэр</TableHead>
          <TableHead>Огноо</TableHead>
          <TableHead>Төлбөр</TableHead>
          <TableHead>Төлсөн</TableHead>
          <TableHead>Алданги</TableHead>
          <TableHead>Нийт төлөх</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {payments.map((p) => (
          <React.Fragment key={`payment_${p.id}`}>
            <TableRow className="w-fit">
              <TableCell className="pr-0 p-0">
                <Checkbox
                  isSelected={!!selected.find((s) => s == `p_${p.id}`)}
                  classNames={{
                    wrapper: "m-0 p-0",
                  }}
                  onValueChange={() => {
                    handleTogglePayment(p);
                  }}
                />
              </TableCell>
              <TableCell colSpan={2}>{p.name}</TableCell>
            </TableRow>
            {p.bills.map((b, i, bills) => (
              <TableRow key={`b_${b.id}`} className="w-fit">
                <TableCell className="pr-0 p-0">
                  <Checkbox
                    isSelected={!!selected.find((s) => s == `b_${b.id}`)}
                    classNames={{
                      wrapper: "m-0 p-0",
                    }}
                    onValueChange={() => {
                      handleToggleBill(b);
                    }}
                  />
                </TableCell>
                <TableCell className="w-3">
                  {i == bills.length - 1 ? "└─" : "├─"}
                </TableCell>
                <TableCell>{b.orgName}</TableCell>
                <TableCell>{b.name}</TableCell>
                <TableCell>
                  {b.year} / {b.month}
                </TableCell>
                <TableCell>{formatter.format(b.billAmount)}</TableCell>
                <TableCell>{formatter.format(b.paidAmount)}</TableCell>
                <TableCell>{formatter.format(b.lossAmount)}</TableCell>
                <TableCell>{formatter.format(b.totalAmount)}</TableCell>
              </TableRow>
            ))}
          </React.Fragment>
        ))}
      </TableBody>
    </Table>
  );
}
