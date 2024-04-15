import { fetchStatements } from "@/actions/statement";
import { StatementRequestBody, StatementResponse,Transaction } from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils";
import { redirect } from "next/navigation";
const lodash = require("lodash");


export default async function StatementList(params: StatementRequestBody) {
  const { account_no, start_date, end_date} = params;
  
  try {
    const statement_list = processResponse(await fetchStatements(params)) as StatementResponse;
    let groupedData = lodash.groupBy(statement_list.transactions, 'date');
    console.log("StatementList.render.groupedData: ",groupedData);
    
    return (
      <div>
        <div><span>account_no:{account_no}</span><span>start_date:{start_date}</span><span>end_date:{end_date}</span></div>
        <span>income{statement_list.income}</span>
        <span>total_balance_before{statement_list.total_balance_before}</span>
        <span>total_balance_after{statement_list.total_balance_after}</span>
          {

              Object.entries(groupedData).map(([date, transactions]: [string, Transaction[]]) => {
                return (
                <li key={date}>
                  <div className="flex flex-row"><span>{date}</span></div>
                  {transactions.map((transaction, index) => (
                    <div key={`${date}-${index}`} className="flex flex-row pr-5">
                      <div className="flex basis-1/5">{transaction.time}</div>
                      <div className="flex basis-1/5">{transaction.debit} </div>
                      <div className="flex basis-1/5">{transaction.credit} </div>
                      <div className="flex basis-1/1">{transaction.description}</div>
                      <div className="flex basis-1/5">{transaction.tofrom_acc_no}</div>
                      <div className="flex basis-1/5">{transaction.terminal_name}</div>
                    </div>
                  ))}
                </li>
              )})
          }
          
      </div>
    );
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/");
    }
  }
}