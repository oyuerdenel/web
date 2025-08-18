"use client";

import { fetchTransactionTemplates } from "@/actions/transfer";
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
  Image,
  Button,
} from "@heroui/react";
import ModalBodySkeleton from "./transfer-template-skeleton";
import { useTranslations, useFormatter } from "next-intl";
import AccountData from "@/components/molecules/account-data";
import SubtitledData from "@/components/atom/subtitle-data";
import { CiLight } from "react-icons/ci";
import { LuNotebookTabs } from "react-icons/lu";

export default function ChooseTemplate({
  onChooseTemplate = () => { },
}: {
  onChooseTemplate?: (template: Template) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState([] as Template[]);
  const { onOpenAuthRequiredModal } = useAuth();
  const t = useTranslations("transfer");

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
        } else {
          throw e;
        }
      })
      .finally(() => {
        setLoading(false);
      });
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChooseTemplate = (template: Template) => {
    setVisible(false);
    onChooseTemplate(template);
    //eslint-disable-next-line react-hooks/exhaustive-deps
  };

  return (
    <>
      <Button onPress={handleOpenModal} className="w-full bg-content2 font-semibold">
        <LuNotebookTabs className="text-base" />
        {t("from-transaction-template")}
      </Button>
      <Modal
        isOpen={visible}
        onOpenChange={onOpenChange}
        scrollBehavior="inside"
        backdrop="blur"
        size="3xl"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>{t("choose-transaction-template")}</ModalHeader>
              <ModalBody>
                {loading && <ModalBodySkeleton length={15} />}
                {!loading && templates.length > 0 && (
                  <table>
                    <tbody>
                      {templates.map((template) => (
                        <TemplateRow
                          key={template.template_id}
                          template={template}
                          onPress={() => {
                            handleChooseTemplate(template);
                          }}
                        />
                      ))}
                    </tbody>
                  </table>
                )}
                {!loading && templates.length == 0 && (
                  <span>{t("no-transaction-templates")}</span>
                )}
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  {t("close")}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}

function TemplateRow({
  template,
  onPress,
}: {
  template: Template;
  onPress?: () => void;
}) {
  const t = useTranslations("transfer");
  const format = useFormatter();

  const formattedNumber = format.number(
    template.amount == -0 ? 0 : template.amount,
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  );
  return (
    <tr
      className="border border-content4 cursor-pointer hover:bg-gray-100"
      onClick={onPress}
    >
      <td className="p-md ">
        <AccountData
          className="font-semibold"
          name={template.to_cust_name}
          currency={template.curr_code}
          bankCode={template.to_bank}
          icon={
            <Image
              alt={template.to_bank}
              className="w-6 h-6 object-contain"
              src={template.logo_url}
            />
          }
          disableActions
          reversed
          switched
        >
          {template.to_acc}
        </AccountData>
      </td>
      <td className="p-md">
        <SubtitledData
          subtitle={t("saved-name")}
          nowrap
          className="font-semibold"
          reversed>
          {template.template_name}
        </SubtitledData>
      </td>
      <td className="p-md">
        <SubtitledData
          subtitle={t("amount")}
          className="text-end font-semibold"
          classNames={{ subtitle: "text-end" }}
          nowrap
          reversed
        >
          {formattedNumber} {template.curr_code}
        </SubtitledData>
      </td>
    </tr>
  );
}
