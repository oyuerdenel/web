import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
} from "@nextui-org/react";
import { useTranslations } from "next-intl";
import { TbChevronRight } from "react-icons/tb";

export default function SelectCategoryModal({
  category,
  onChangeCategory = (cat: string | null) => {},
}: {
  category: string | null;
  onChangeCategory: (category: string | null) => void;
}) {
  const t = useTranslations("bpay");
  return (
    <Modal
      isOpen={category == "none"}
      isDismissable
      onOpenChange={(isOpen) => {
        if (!isOpen) onChangeCategory(null);
      }}
    >
      <ModalContent>
        <ModalHeader>{t("search-type")}</ModalHeader>
        <ModalBody>
          <Button
            endContent={<TbChevronRight />}
            onPress={() => {
              onChangeCategory("address");
            }}
          >
            {t("seach-by-address")}
          </Button>
          <Button
            endContent={<TbChevronRight />}
            onPress={() => {
              onChangeCategory("user_code");
            }}
          >
            {t("by-customer-id")}
          </Button>
          <Button
            endContent={<TbChevronRight />}
            onPress={() => {
              onChangeCategory("eletricity");
            }}
          >
            {t("electric")}
          </Button>
          <Button
            endContent={<TbChevronRight />}
            onPress={() => {
              onChangeCategory("univision");
            }}
          >
            {t("univision")}
          </Button>
          <Button
            endContent={<TbChevronRight />}
            onPress={() => {
              onChangeCategory("skymedia");
            }}
          >
            {t("skymedia")}
          </Button>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
