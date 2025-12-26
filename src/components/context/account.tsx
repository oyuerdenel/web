"use client";

import { createContext, useContext, useState } from "react";
import { processResponse } from "@/lib/utils/client";
import { Account, AccountListResponse, AccountTypeResponse } from "@/lib/data/types";
import { fetchAccounts } from "@/actions/account";

type AccountsContextType = {
    accounts: Account[] | undefined;
    load: (
        filter?: (acct: Account) => boolean,
        forceReload?: boolean
    ) => Promise<void>;
    loading: boolean;
};

const AccountsContext = createContext<AccountsContextType>({
    accounts: undefined,
    load: async (filter: ((accts: Account) => boolean) | undefined = undefined, force: boolean = false) => { },
    loading: false
});

export const useAccounts = () => useContext(AccountsContext);

export const AccountProvider = ({ children }: { children: React.ReactNode }) => {
    const [accounts, setAccounts] = useState<Account[] | undefined>(undefined);
    const [loading, setLoading] = useState(false);
    const [loaded, setLoaded] = useState(false);

    const load = async (filter: ((accts: Account) => boolean) | undefined = undefined, force: boolean = false) => {
        if (loading || loaded && !force) return;

        setLoading(true);
        try {
            const rsp = await fetchAccounts();
            const response = processResponse(rsp) as AccountListResponse;
            var accounts = response.types
                .map((type: AccountTypeResponse) => type.accounts)
                .flat();

            if (filter) {
                accounts = accounts.filter(filter);
            }
            setAccounts(accounts);
            setLoaded(true);
        } catch (err) {
        } finally {
            setLoading(false);
        }
    };

    return (
        <AccountsContext.Provider value={{ accounts, load, loading }}>
            {children}
        </AccountsContext.Provider>
    );
};