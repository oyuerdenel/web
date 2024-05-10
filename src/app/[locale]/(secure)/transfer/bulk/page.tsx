import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import TransferBulkForm from "@/components/page/transfer/bulk/form";

const initialFormState = { message: null, errors: {} };

export default function Page() {
  const TranslatedTransferBulkForm = WithTranslationsProvider(
    TransferBulkForm,
    ["global", "transfer", "transfer.errors"]
  );

  return <TranslatedTransferBulkForm />;
}
