import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
} from "@nextui-org/react";
import { useCallback, useState } from "react";
import { TbSearch } from "react-icons/tb";
import SelectCategoryModal from "./search/select-category-modal";
import SearchAddressModal from "./search/search-address-modal";
import { Bill, BillResult } from "@/lib/bpay/types";
import ResultModal from "./search/result-modal";

export default function Search({
  onSelectBill = () => {},
}: {
  onSelectBill?: (bill: BillResult) => void;
}) {
  const [searchCategory, setSearchCategory] = useState(null as string | null);

  const [result, setResult] = useState(null as BillResult[] | null);
  return (
    <>
      <Button
        className="flex justify-between"
        onPress={() => {
          setSearchCategory("none");
        }}
        endContent={<TbSearch />}
      >
        Хайх
      </Button>
      <SelectCategoryModal
        category={searchCategory}
        onChangeCategory={setSearchCategory}
      />
      <SearchAddressModal
        isDismissable={false}
        isOpen={searchCategory === "address"}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setSearchCategory(null);
          }
        }}
        onSuccess={(result: BillResult[]) => {
          setResult(result);
          setSearchCategory(null);
        }}
      />
      <ResultModal
        result={result}
        onSelectBill={(bill: BillResult) => {
          onSelectBill(bill);
          setResult(null);
          setSearchCategory(null);
        }}
        onBack={() => {
          setSearchCategory("none");
          setResult(null);
        }}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setResult(null);
          }
        }}
      />
    </>
  );
}
