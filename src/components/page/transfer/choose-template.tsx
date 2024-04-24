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
import { number } from "zod";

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
  }, []);

  const handleChooseTemplate = useCallback((template: Template) => {
    setVisible(false);
    onChooseTemplate(template);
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
              <ModalHeader>Гүйлгээний заграв сонгох</ModalHeader>
              <ModalBody>
                {loading && <ModalBodySkeleton length={15} />}
                {!loading && (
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

function getRandomWidth(min = 1, max = 12) {
  var denominator = 12;
  var numenator = Math.round(Math.random() * (max - min) + min);

  for (var i = 6; i >= 2; i--) {
    if (i === 5) continue;
    if (numenator % i == 0) {
      numenator = numenator / i;
      denominator = denominator / i;
      break;
    }
  }

  return `w-${numenator}/${denominator}`;
}

function ModalBodySkeleton({ length = 7 }: { length?: number }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length }, (v: number, index: number) => (
        <Card className="mx-2">
          <CardBody className="flex flex-row items-center justify-around">
            <Skeleton className="h-6 w-6 rounded before:border-t-0 mx-1" />
            <div className="flex flex-col gap-2 flex-1  ml-2 my-3">
              <Skeleton
                className={`h-4 rounded before:border-t-0 ${getRandomWidth(
                  2,
                  7
                )}`}
              />
              <Skeleton
                className={`h-3 rounded before:border-t-0 ${getRandomWidth(
                  3,
                  9
                )}`}
              />
            </div>
            <div className="w-4"></div>
          </CardBody>
        </Card>
      ))}
    </div>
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
