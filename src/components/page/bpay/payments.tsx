import { Bill, Payment } from "@/lib/bpay/types";
import { Button, Checkbox } from "@nextui-org/react";
import {
  Table,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
  TableHeader,
  TableFooter,
} from "@/components/ui/table";
import React, { useState } from "react";

export default function Payments({
  payments,
  onPayBills = () => {},
}: {
  payments: Payment[];
  onPayBills?: (bills: Bill[]) => void;
}) {
  const formatter = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const [selected, setSelected] = useState([] as string[]);
  const [selectedBills, setSelectedBills] = useState([] as Bill[]);

  const handleSelectToggleAll = (isSelected: boolean) => {
    var temp = [...selected];
    const tempBills = [] as Bill[];
    if (!isSelected) {
      temp = [];
    } else {
      temp = ["all"];
      payments.forEach((p) => {
        temp.push(`p_${p.id}`);
        p.bills.forEach((b) => {
          temp.push(`b_${b.id}`);
          tempBills.push(b);
        });
      });
    }
    setSelected(temp);
    setSelectedBills(tempBills);
  };

  const handleTogglePayment = (payment: Payment) => {
    const indexPayment = selected.findIndex((s) => s == `p_${payment.id}`);
    const indexAll = selected.findIndex((s) => s == `all`);
    var hasAll = true;
    var removeIndices = indexAll > -1 ? [indexAll] : [];
    var removeBillIndices = [] as number[];
    var temp = [...selected];
    var tempBills = [...selectedBills];
    if (indexPayment > -1) {
      removeIndices.push(indexPayment);
      payment.bills.forEach((b) => {
        var index = -1;
        if ((index = selected.findIndex((s) => s == `b_${b.id}`)) > -1) {
          removeIndices.push(index);
        }
        index = -1;
        if ((index = selectedBills.findIndex((bill) => b.id == bill.id)) > -1) {
          removeBillIndices.push(index);
        }
      });
      hasAll = false;
    } else {
      temp.push(`p_${payment.id}`);
      var pAll = true;
      loop1: for (var i = 0; i < payments.length; i++) {
        for (var j = 0; j < payments[i].bills.length; j++) {
          if (payments[i].id != payment.id && !hasAll) continue;
          if (!temp.find((s) => s == `b_${payments[i].bills[j].id}`)) {
            if (payments[i].id == payment.id) {
              temp.push(`b_${payments[i].bills[j].id}`);
              tempBills.push(payments[i].bills[j]);
            } else if (hasAll) {
              hasAll = false;
              continue;
            }
          }
        }
      }
    }

    removeIndices.sort();
    for (var i = removeIndices.length - 1; i >= 0; i--) {
      temp.splice(removeIndices[i], 1);
    }

    removeBillIndices.sort();
    for (var i = removeBillIndices.length - 1; i >= 0; i--) {
      tempBills.splice(removeBillIndices[i], 1);
    }

    if (hasAll) {
      temp.push("all");
    }
    setSelectedBills(tempBills);
    setSelected(temp);
  };

  const handleToggleBill = (bill: Bill) => {
    var temp = [...selected];
    var tempBills = [...selectedBills];

    const indexAll = temp.findIndex((s) => s == `all`);
    if (indexAll > -1) temp.splice(indexAll, 1);

    const index = temp.findIndex((s) => s == `b_${bill.id}`);
    const indexBill = tempBills.findIndex((b) => b.id == bill.id);
    if (index > -1) {
      temp.splice(index, 1);

      if (indexBill > -1) {
        tempBills.splice(indexBill, 1);
      }
    } else {
      temp.push(`b_${bill.id}`);
      if (indexBill == -1) {
        tempBills.push(bill);
      }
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
    setSelectedBills(tempBills);
  };

  const sum = selectedBills.reduce((billAcc, b) => billAcc + b.paidAmount, 0);

  const handlePay = async () => {
    onPayBills(selectedBills);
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
          <TableHead className="text-right">Төлбөр</TableHead>
          <TableHead className="text-right">Алданги</TableHead>
          <TableHead className="text-right">Нэхэмжилсэн</TableHead>
          <TableHead className="text-right">Нийт төлөх</TableHead>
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
                <TableCell className="text-right">
                  {formatter.format(b.billAmount)}
                </TableCell>
                <TableCell className="text-right">
                  {formatter.format(b.lossAmount)}
                </TableCell>
                <TableCell className="text-right">
                  {formatter.format(b.totalAmount)}
                </TableCell>
                <TableCell className="text-right">
                  {formatter.format(b.paidAmount)}
                </TableCell>
              </TableRow>
            ))}
          </React.Fragment>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={8} className="text-right">
            Төлөх:
          </TableCell>
          <TableCell className="text-right">{formatter.format(sum)}</TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={8}></TableCell>
          <TableCell className="text-right">
            <Button
              color="primary"
              onPress={handlePay}
              isDisabled={sum == 0 || !sum}
            >
              Төлөх
            </Button>
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
