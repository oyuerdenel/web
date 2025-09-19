
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import PageClient from "./page-client";
import { AuthError, processResponse } from "@/lib/utils";
import { EmongoliaInvoiceResponse } from "@/lib/data/etax.types";
import { redirect } from "next/navigation";
import { fetchEmongolia } from "@/actions/etax";

export default async function Page(props: any) {
  const PageWithTranslations = WithTranslationsProvider(PageClient, [
    "global",
    "transfer",
    "invoice",
  ]);
  let invoices : EmongoliaInvoiceResponse;
  try{
      invoices = processResponse(await fetchEmongolia("РЭ85012068")) as EmongoliaInvoiceResponse;
      return <PageWithTranslations {...props} invoices={invoices.invoices}/>;
  } catch (e){
      if (e instanceof AuthError) {
          redirect("/transfer");
      } else {
          throw e;
      }
  }
}
