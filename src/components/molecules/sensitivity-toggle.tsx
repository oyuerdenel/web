"use client";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useSensitivity } from "../context/sensitivity";
//import { Button } from "../atom";
import { Button, Tooltip } from "@nextui-org/react";

import { useTranslations } from "next-intl";
import HeaderButton from "./header-button";

export default function SensitivityToggle({ ...props }) {
  const { isBlurred, setIsBlurred } = useSensitivity();
  const t = useTranslations("global");
  return (
    <Tooltip
      showArrow
      content={isBlurred ? t("show-sensitive-info") : t("hide-sensitive-info")}
    >
      <HeaderButton
        onPress={() => {
          setIsBlurred(!isBlurred);
        }}
      >
        {isBlurred ? (
          <FiEyeOff className="text-base text-default-500 pointer-events-none" />
        ) : (
          <FiEye className="text-base text-default-500 pointer-events-none" />
        )}
      </HeaderButton>
    </Tooltip>
  );
}
