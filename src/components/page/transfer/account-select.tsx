
"use client";
import { Account } from "@/lib/data/types";
import { SelectItem, SelectProps, SelectedItemProps, select } from "@heroui/react";
import { Select } from "@heroui/react";
import { useEffect, useState, ReactNode, useMemo, useCallback } from "react";
import { AuthError, confirmIban, formatIban } from "@/lib/utils";
import { type Selection } from "@heroui/react";
import { LuArrowDown } from "react-icons/lu";
import { useTranslations } from "next-intl";
import { useAccounts } from "@/components/context/account";
export default function AccountSelect({
  defaultAccount,
  onSelectionChange = () => { },
  useFilter = true,
  selectedCurr = [],
  showCurr = false,
  ...props
}: Omit<SelectProps, "children" | "onSelectionChange"> & {
  children?: ReactNode;
  defaultAccount?: string;
  useFilter?: boolean;
  selectedCurr?: string[];
  showCurr?: boolean;
  onSelectionChange?: (accounts: Account[]) => void;
}) {
  const [selectedKeys, setSelected] = useState<Set<string>>(new Set());
  const { accounts, load: loadAccounts, loading: loadingAccounts } = useAccounts()

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const filteredAccounts = useMemo(() => {
    if (!accounts) return [];
    if (!useFilter) return accounts;

    return accounts.filter(account =>
      account.can_transfer &&
      (
        selectedCurr.length === 0 ||
        selectedCurr.includes(account.currency)
      )
    );
  }, [accounts, useFilter, selectedCurr]);

  /**
   * setting default selected account
   */
  const handleSelectionChange = useCallback((selectedAccounts: Selection) => {
    if (filteredAccounts && !!selectedAccounts && selectedAccounts instanceof Set) {
      onSelectionChange(
        filteredAccounts.filter(
          (acct) =>
            (
              Array.from(
                (selectedAccounts as Set<React.Key>).values()
              ) as string[]
            ).includes(acct.account_no)
        )
      );
    }
    setSelected(selectedAccounts as Set<string>);
  },[filteredAccounts,onSelectionChange]);
  useEffect(() => {
    if (!Array.isArray(filteredAccounts) || filteredAccounts.length === 0) return;
    if (selectedKeys && selectedKeys.size > 0) return;

    let selection = new Set<string>();

    if (defaultAccount) {
      const selectedAccount = filteredAccounts.find(
        (acct) => acct.account_no == defaultAccount
      );
      if (selectedAccount) {
        selection.add(selectedAccount.account_no);
      }
    } else if (filteredAccounts.length === 1) {
      selection.add(filteredAccounts[0].account_no);
    } else {
      const mainAccount = filteredAccounts.find((acct) => acct.is_default === true);
      if (mainAccount) {
        selection.add(mainAccount.account_no);
      }
    }

    if (selection.size > 0) {
      handleSelectionChange(selection);
    }
  }, [filteredAccounts, defaultAccount,handleSelectionChange, selectedKeys ]);



  return (
    <Select
      // @ts-ignore
      items={filteredAccounts ?? ([] as Account[])}
      aria-label={`select account`}
      // placeholder={t("choose")}
      placeholder=""
      selectedKeys={selectedKeys}

      classNames={{
        trigger: "bg-content2",
      }}
      onSelectionChange={handleSelectionChange}
      isLoading={loadingAccounts}
      selectorIcon={<LuArrowDown size={"1rem"} />}
      renderValue={(items) =>
        items.map((item) => (
          <AccountDisplay
            key={(item as SelectedItemProps<Account>).data?.account_no}
            acct={(item as SelectedItemProps<Account>).data}
            showCurr={false}
          />
        ))
      }
      {...props}
    >
      {
        (acct: Account) => (
          <SelectItem
            key={acct.account_no}
            textValue={acct.account_no}
          >
            <AccountDisplay acct={acct} showCurr={showCurr}/>
          </SelectItem>
        )
      }
    </Select>
  );
}

function AccountDisplay({ acct, showCurr }: { acct?: Account | null; showCurr:boolean }) {
  var acctDisplay = acct?.account_no + " " + acct?.currency.toUpperCase();
  if (confirmIban(acct?.account_no)) {
    acctDisplay = formatIban(acct?.account_no) as string;
  }

  return (
    <div className="flex flex-row justify-between items-center">
      <div className="flex flex-col">
        <span className="text-semibold">
          {acctDisplay}
        </span>
        <span className="text-content6 text-sm">{acct?.account_name}</span>
      </div>
      {
        !!showCurr &&
        <span className="text-xs">
        {acct?.currency}
      </span>}
    </div>
  );
}

