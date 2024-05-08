import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import TransferBatchForm from "@/components/page/transfer/batch/form";

const initialFormState = { message: null, errors: {} };

export default function Page() {
  const TranslatedTransferBatchForm = WithTranslationsProvider(
    TransferBatchForm,
    ["global", "transfer", "transfer.errors"]
  );

  return <TranslatedTransferBatchForm />;
}
