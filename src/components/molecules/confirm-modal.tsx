import { Modal, Button, ModalContent } from "@heroui/react";
import { ModalFooter, ModalProps } from "@heroui/react";

const ConfirmModal = ({ onCancel, onConfirm, loading = false, children, ...rest }: { loading?: boolean, onCancel: () => void, onConfirm: () => void } & ModalProps) => {
  return (
    <Modal onClose={onCancel} {...rest}>
      <ModalContent className="flex items-center justify-center p-4">
        {children}
        <ModalFooter className="flex justify-end gap-2">
          <Button variant="ghost" onPress={onCancel}>Cancel</Button>
          <Button isLoading={loading} color="primary" onPress={onConfirm}>Confirm</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default ConfirmModal;
