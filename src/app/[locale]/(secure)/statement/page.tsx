'use client'
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account } from "@/lib/data/types";
import { SubmitButton } from "@/components/atom";

import { redirect } from "next/navigation";
import { Input } from "@/components/atom";
import { FiEdit} from "react-icons/fi";
import { statement } from "@/actions/statement";
import { BogdResponse } from "@/types";
import { useFormState } from "react-dom";
import { useEffect } from "react";
import { StatementTypeResponse } from "@/lib/data/types";

const initialState: BogdResponse<any> = {
    error: null,
    data: {success: false}
  };

export default function Page() {

  var formResponse: StatementTypeResponse;
  const [response, formAction] = useFormState(statement, initialState);
  formResponse = processResponse(response) as StatementTypeResponse;

  useEffect(() => {
    formResponse.transactions.forEach(console.log);
  }, [response]);


  return (
      <div>
        <form action={formAction}>
        <Input
            size={"lg"}
            name="account_no"
            label="Дансны дугаар"
            defaultValue="8000002401"
        />
        <Input
            size={"lg"}
            name="start_date"
            label="Эхлэх хугацаа"
            defaultValue="2023-04-04"
        />
        <Input
            size={"lg"}
            name="end_date"
            label="Дуусах хугацаа"
            defaultValue="2023-04-06"
        />
        <div className="flex justify-end my-3">
            <SubmitButton color="primary">
                gggg
            </SubmitButton>
        </div>
        </form>
        
      </div>













    );
}

