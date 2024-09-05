import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button
} from "@nextui-org/react";

import { useTranslations } from "next-intl";

export default function AuthRequiredModal({
  isOpen,
  onOpen,
  onClose,
  ...props
}: {
  onOpen: () => void;
  onClose: () => void;
  isOpen: boolean;
}) {
  const t = useTranslations("security");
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
              {t("please-relogin")}
            </ModalHeader>
            <ModalBody>
              <p>{t("session-expired-relogin")}</p>
            </ModalBody>
            <ModalFooter>
              <Button
                color="primary"
                onPress={() => {
                  onClose();
                }}
              >
                {t("login")}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
