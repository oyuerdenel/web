import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  useDisclosure,
} from "@nextui-org/react";

import { useRouter } from "next/navigation";

export default function AuthRequiredModal({
  callbackUrl,
  isOpen,
  onOpen,
  onClose,
  ...props
}: {
  callbackUrl?: string | null;
  onOpen: () => void;
  onClose: () => void;
  isOpen: boolean;
}) {
  const router = useRouter();
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      backdrop={"blur"}
      isDismissable={false}
      hideCloseButton={true}
      {...props}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              Дахин нэвтэрнэ үү
            </ModalHeader>
            <ModalBody>
              <p>Нэвтрэх эрхийн хугацаа дууссан байна. Та дахин нэвтэрнэ үү</p>
            </ModalBody>
            <ModalFooter>
              <Button
                color="primary"
                onPress={() => {
                  onClose();
                  router.push(
                    "/" + (!!callbackUrl ? `?callbackUrl=${callbackUrl}` : "")
                  );
                }}
              >
                Нэвтрэх
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
