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
import { useTranslations } from "next-intl";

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
                  router.push(
                    "/login" + (!!callbackUrl ? `?callbackUrl=${callbackUrl}` : "")
                  );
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
