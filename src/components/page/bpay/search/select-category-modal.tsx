import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
} from "@nextui-org/react";
import { TbChevronRight } from "react-icons/tb";

export default function SelectCategoryModal({
  category,
  onChangeCategory = (cat: string | null) => {},
}: {
  category: string | null;
  onChangeCategory: (category: string | null) => void;
}) {
  return (
    <Modal
      isOpen={category == "none"}
      isDismissable
      onOpenChange={(isOpen) => {
        if (!isOpen) onChangeCategory(null);
      }}
    >
      <ModalContent>
        <ModalHeader>Хайлтын төрөл</ModalHeader>
        <ModalBody>
          <Button
            endContent={<TbChevronRight />}
            onPress={() => {
              onChangeCategory("address");
            }}
          >
            Хаягаар
          </Button>
          <Button
            endContent={<TbChevronRight />}
            onPress={() => {
              onChangeCategory("user_code");
            }}
          >
            Хэрэглэгчийн кодоор
          </Button>
          <Button
            endContent={<TbChevronRight />}
            onPress={() => {
              onChangeCategory("eletricity");
            }}
          >
            Цахилгаан
          </Button>
          <Button
            endContent={<TbChevronRight />}
            onPress={() => {
              onChangeCategory("univision");
            }}
          >
            Юнивишн
          </Button>
          <Button
            endContent={<TbChevronRight />}
            onPress={() => {
              onChangeCategory("skymedia");
            }}
          >
            СкайМедиа
          </Button>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
