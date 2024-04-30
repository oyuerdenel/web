"use client";

import { fetchTransactionTemplates } from "@/actions/transfer";
import { Button } from "@/components/atom";
import { useAuth } from "@/components/context/auth";
import { Template } from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { BogdResponse } from "@/types";
import { useCallback, useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Accordion,
  AccordionItem,
  Image,
  Card,
  Skeleton,
  CardBody,
} from "@nextui-org/react";
import ModalBodySkeleton from "./transfer-template-skeleton";

export default function ChooseTemplate({
  onChooseTemplate = () => {},
}: {
  onChooseTemplate?: (template: Template) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState([] as Template[]);
  const { onOpenAuthRequiredModal } = useAuth();

  const onOpenChange = useCallback((isOpen: boolean) => {
    setVisible(isOpen);
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenModal = useCallback(() => {
    setVisible(true);
    setLoading(true);
    (fetchTransactionTemplates() as Promise<BogdResponse<Template[]>>)
      .then((rsp) => {
        var templates = processResponse(rsp) as Template[];
        setTemplates(templates);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transfer");
        }
      })
      .finally(() => {
        setLoading(false);
      });
      //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChooseTemplate = useCallback((template: Template) => {
    setVisible(false);
    onChooseTemplate(template);
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Button onPress={handleOpenModal}>Гүйлгээний загвараас</Button>
      <Modal
        isOpen={visible}
        onOpenChange={onOpenChange}
        scrollBehavior="inside"
        backdrop="blur"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Гүйлгээний загвар сонгох</ModalHeader>
              <ModalBody>
                {loading && <ModalBodySkeleton length={15} />}
                {!loading && templates.length > 0 && (
                  <Accordion variant="splitted">
                    {templates.map((template) => (
                      <AccordionItem
                        key={template.template_id}
                        startContent={
                          <Image
                            alt={template.to_bank}
                            className="w-6 h-6 object-contain"
                            src={template.logo_url}
                          />
                        }
                        title={template.template_name}
                        subtitle={template.description}
                      >
                        <TemplateDisplayContent
                          template={template}
                          onPress={handleChooseTemplate}
                        />
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
                {!loading && templates.length == 0 && (
                  <span>Гүйлгээний загвар бахйгүй</span>
                )}
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Close
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}

function TemplateDisplayContent({
  template,
  onPress = () => {},
}: {
  template: Template;
  onPress?: Function;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="text-center">хаанаас</div>
      <div className="flex justify-between">
        <span>данс</span>
        <span>{template.from_acc}</span>
      </div>
      <div className="text-center">хаашааа</div>
      <div className="flex justify-between">
        <span>acct</span>
        <span>{template.to_acc}</span>
      </div>
      <div className="flex justify-between">
        <span>acct name</span>
        <span>{template.to_cust_name}</span>
      </div>
      <div className="flex justify-between">
        <span>ammount</span>
        <span>{template.amount}</span>
      </div>
      <Button
        onPress={() => {
          onPress(template);
        }}
      >
        Сонгох
      </Button>
    </div>
  );
}
