import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";

import { useRouter } from 'next/navigation'

export default function AuthRequiredModal({ isOpen, onOpen, onClose, ...props }: { onOpen: () => void, onClose: () => void, isOpen: boolean }) {
  const router = useRouter();
  return (<Modal isOpen={isOpen} onClose={onClose} backdrop={'blur'} {...props}>
    <ModalContent>
      {(onClose) => (
        <>
          <ModalHeader className="flex flex-col gap-1">Дахин нэвтэрнэ үү</ModalHeader>
          <ModalBody>
            <p>
              Нэвтрэх эрхийн хугацаа дууссан байна. Та дахин нэвтэрнэ үү
            </p>
          </ModalBody>
          <ModalFooter>
            <Button color="primary" onPress={() => {
              onClose();
              router.push('/login');
            }}>
              Нэвтрэх
            </Button>
          </ModalFooter>
        </>
      )}
    </ModalContent>
  </Modal>);
}