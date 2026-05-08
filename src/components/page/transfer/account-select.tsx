"use client";

import { useEffect, useState, ReactNode, useMemo, useCallback } from "react";
import { SelectItem, type Selection } from "@heroui/react";
/**
 * TODO - implement customSelect
 */

import { Account } from "@/lib/data/types";
import { confirmIban, formatIban } from "@/lib/utils";
import { useAccounts } from "@/components/context/account";
import AvailableBalance from "./available-balance";
import { LuChevronDown } from "react-icons/lu";
import Select, { SelectProps } from "@/components/atom/select";
import IbanSpan from "@/components/atom/iban-span";

export type AccountSelectProps = Omit<
  SelectProps,
  "children" | "onSelectionChange"
> & {
  children?: ReactNode;
  defaultAccount?: string;
  onSelectionChange?: (accounts: Account[]) => void;
  disabledAccounts?: string[];
  useFilter?: boolean;
  selectedCurr?: string[];
  showCurr?: boolean;
  showBalance?: boolean;
};

export default function AccountSelect({
  defaultAccount,
  onSelectionChange = () => {},
  disabledAccounts = [],
  useFilter = true,
  selectedCurr = [],
  showCurr = false,
  showBalance,
  ...props
}: AccountSelectProps) {
  const [selectedKeys, setSelected] = useState<Set<string>>(new Set());
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const {
    accounts,
    load: loadAccounts,
    loading: loadingAccounts,
  } = useAccounts();

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const filteredAccounts = useMemo(() => {
    if (!accounts) return [];
    if (!useFilter) return accounts;
    return accounts.filter(
      (account) =>
        account.can_transfer &&
        (selectedCurr.length === 0 ||
          selectedCurr.includes(account.currency)) &&
        (disabledAccounts.length === 0 ||
          !disabledAccounts.includes(account.account_no)),
    );
  }, [accounts, useFilter, selectedCurr, disabledAccounts]);

  /**
   * setting default selected account
   */
  const handleSelectionChange = useCallback(
    (selection: Selection) => {
      if (!(selection instanceof Set)) return;

      const keys = Array.from(selection) as string[];
      const selected = filteredAccounts.filter((acct) =>
        keys.includes(acct.account_no),
      );
      setSelected(selection as Set<string>);
      setSelectedAccount(selected[0] ?? null);
      onSelectionChange(selected);
    },
    [filteredAccounts, onSelectionChange],
  );

  useEffect(() => {
    if (!Array.isArray(filteredAccounts) || filteredAccounts.length === 0)
      return;
    if (selectedKeys && selectedKeys.size > 0) return;

    let selection = new Set<string>();

    if (defaultAccount) {
      const selectedAccount = filteredAccounts.find(
        (acct) => acct.account_no == defaultAccount,
      );
      if (selectedAccount) {
        selection.add(selectedAccount.account_no);
      }
    } else if (filteredAccounts.length === 1) {
      selection.add(filteredAccounts[0].account_no);
    } else {
      const mainAccount = filteredAccounts.find(
        (acct) => acct.is_default === true,
      );
      if (mainAccount) {
        selection.add(mainAccount.account_no);
      }
    }

    if (selection.size > 0) {
      handleSelectionChange(selection);
    }
  }, [filteredAccounts, defaultAccount, handleSelectionChange, selectedKeys]);

  return (
    <div className="flex gap-md items-start">
      <Select
        aria-label={`select account`}
        placeholder=""
        selectedKeys={selectedKeys}
        classNames={{
          base: "grow",
          trigger: "bg-content2 min-h-[3rem] min-w-0",

        }}
        onSelectionChange={handleSelectionChange}
        isLoading={loadingAccounts}
        selectorIcon={<LuChevronDown size={"1rem"} />}
        renderValue={() =>
          selectedAccount ? (
            <AccountDisplay acct={selectedAccount} showCurr={false} />
          ) : null
        }
        {...props}
      >
        {filteredAccounts.map((acct) => (
          <SelectItem key={acct.account_no} textValue={acct.account_no}>
            <AccountDisplay acct={acct} showCurr={showCurr} />
          </SelectItem>
        ))}
      </Select>
      {!!showBalance && (
        <AvailableBalance
          currency={selectedAccount?.currency ?? ""}
          avail_balance={selectedAccount?.avail_balance ?? 0}
        />
      )}
    </div>
  );
}

function AccountDisplay({
  acct,
  showCurr,
}: {
  acct?: Account | null;
  showCurr: boolean;
}) {
  let acctDisplay = acct?.account_no + " " + acct?.currency.toUpperCase();
  if (confirmIban(acct?.account_no)) {
    acctDisplay = formatIban(acct?.account_no) as string;
  }

  return (
    <div className="flex flex-row justify-between items-center gap-sm min-w-0">
      <div className="flex flex-col min-w-0 flex-1 w-0">
        <IbanSpan className="truncate">{acctDisplay}</IbanSpan>
        <span className="truncate text-content6 text-sm">{acct?.account_name}</span>
      </div>
      {!!showCurr && <span className="shrink-0 text-xs">{acct?.currency}</span>}
    </div>
  );
}
