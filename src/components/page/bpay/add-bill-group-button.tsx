"use client";
import { createBillGroup } from "@/actions/bpay";
import { SubmitButton } from "@/components/atom";
import { processResponse } from "@/lib/utils/client";
import { BogdResponse } from "@/types";
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@nextui-org/react";
import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { TbPlus } from "react-icons/tb";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function AddBillGroupButton({
  onAddSuccess = () => {},
}: {
  onAddSuccess?: () => void;
}) {
  const [formResponse, formAction] = useFormState(createBillGroup, null);
  const [isOpen, setIsOpen] = useState(false);
  var response = null;
  const router = useRouter();
  useEffect(() => {
    if (!!formResponse) {
      try {
        response = processResponse(formResponse as BogdResponse<any>);
      } catch (e) {
        if (e instanceof Error) {
          toast.error(e.message);
        } else {
          toast.error(e as string);
        }
      } finally {
        router.refresh();
        onAddSuccess();
        setIsOpen(false);
      }
    }
  }, [formResponse]);

  return (
    <>
      <Button
        endContent={<TbPlus />}
        onPress={() => {
          setIsOpen(true);
        }}
      >
        Төлбөрийн жагсаалт нэмэх
      </Button>
      <Modal isOpen={isOpen} onOpenChange={setIsOpen}>
        <form action={formAction}>
          <ModalContent>
            <ModalHeader>Төлбөрийн жагсаалт нэмэх</ModalHeader>
            <ModalBody>
              <Input name="group-name" label="Жагсаалтын нэр" />
            </ModalBody>
            <ModalFooter>
              <SubmitButton>нэмэх</SubmitButton>
            </ModalFooter>
          </ModalContent>
        </form>
      </Modal>
    </>
  );
}
