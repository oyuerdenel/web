
"use client";
import { Account } from "@/lib/data/types";
import { SelectItem, SelectProps, SelectedItemProps } from "@heroui/react";
import { Select } from "@heroui/react";
import { useEffect, useState, ReactNode } from "react";
import { AuthError, confirmIban, formatIban } from "@/lib/utils";
import { type Selection } from "@heroui/react";
import { LuArrowDown } from "react-icons/lu";
import { useTranslations } from "next-intl";
import { useAccounts } from "@/components/context/account";
export default function AccountSelect({
  defaultAccount,
  onSelectionChange = () => { },
  useFilter = true,
  ...props
}: Omit<SelectProps, "children" | "onSelectionChange"> & {
  children?: ReactNode;
  defaultAccount?: string;
  useFilter?: boolean;
  onSelectionChange?: (accounts: Account[]) => void;
}) {
  const t = useTranslations("transfer");
  const [selectedKeys, setSelected] = useState<Set<string>>(new Set());
  const { accounts, load: loadAccounts, loading: loadingAccounts } = useAccounts()

  useEffect(() => {
    loadAccounts(useFilter ? ((acct) => acct.can_transfer) : undefined);
  }, [selectedKeys]);

  /**
   * setting default selected account
   */
  useEffect(() => {
    if (!Array.isArray(accounts) || accounts.length === 0) return;
    if (selectedKeys && selectedKeys.size > 0) return;

    let selection = new Set<string>();

    if (defaultAccount) {
      const selectedAccount = accounts.find(
        (acct) => acct.account_no == defaultAccount
      );
      if (selectedAccount) {
        selection.add(selectedAccount.account_no);
      }
    } else if (accounts.length === 1) {
      selection.add(accounts[0].account_no);
    } else {
      const mainAccount = accounts.find((acct) => acct.is_default === true);
      if (mainAccount) {
        selection.add(mainAccount.account_no);
      }
    }

    if (selection.size > 0) {
      handleSelectionChange(selection);
    }
  }, [accounts, defaultAccount]);


  const handleSelectionChange = (selectedAccounts: Selection) => {
    if (accounts && !!selectedAccounts && selectedAccounts instanceof Set) {
      onSelectionChange(
        accounts.filter(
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
  };

  return (
    <Select
      // @ts-ignore
      items={accounts ?? ([] as Account[])}
      aria-label={`select account`}
      // placeholder={t("choose")}
      placeholder=""
      selectedKeys={selectedKeys}

      classNames={{
        trigger: "bg-content2 w-352 min-w-[352px]",
      }}
      onSelectionChange={handleSelectionChange}
      isLoading={loadingAccounts}
      selectorIcon={<LuArrowDown size={"1rem"} />}
      renderValue={(items) =>
        items.map((item) => (
          <AccountDisplay
            key={(item as SelectedItemProps<Account>).data?.account_no}
            acct={(item as SelectedItemProps<Account>).data}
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
            <AccountDisplay acct={acct} />
          </SelectItem>
        )
      }
    </Select>
  );
}

function AccountDisplay({ acct }: { acct?: Account | null }) {
  var acctDisplay = acct?.account_no + " " + acct?.currency.toUpperCase();
  if (confirmIban(acct?.account_no)) {
    acctDisplay = formatIban(acct?.account_no) as string;
  }

  return (
    <div className="flex flex-col">
      <span className="text-semibold">
        {acctDisplay}
      </span>
      <span className="text-content6 text-sm">{acct?.account_name}</span>
    </div>
  );
}

