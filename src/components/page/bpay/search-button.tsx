import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
} from "@nextui-org/react";
import { useCallback, useState } from "react";
import { TbChevronRight } from "react-icons/tb";
import SelectCategoryModal from "./search/select-category-modal";
import SearchAddressModal from "./search/search-address-modal";

export default function Search() {
  const [searchCategory, setSearchCategory] = useState(null as string | null);
  const handleSearch = useCallback(() => {}, []);
  return (
    <>
      <Button
        className="flex justify-between"
        onPress={() => {
          setSearchCategory("none");
        }}
      >
        Хайх
      </Button>
      <SelectCategoryModal
        category={searchCategory}
        onChangeCategory={setSearchCategory}
      />
      <SearchAddressModal
        isOpen={searchCategory === "address"}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setSearchCategory(null);
          }
        }}
      />
    </>
  );
}
