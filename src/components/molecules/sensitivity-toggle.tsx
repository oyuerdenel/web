"use client";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useContext } from "react";
import { useSensitivity } from "../context/sensitivity";
//import { Button } from "../atom";
import { Tooltip, Button } from "@nextui-org/react";

export default function SensitivityToggle({ ...props }) {
  const { isBlurred, setIsBlurred } = useSensitivity();
  return (
    <Tooltip showArrow={true} content={isBlurred ? "Мөнгөн дүн харах" : "Мөнгөн дүн нуух"}>
      <Button
        color="default" 
        variant="ghost"
        radius="full"
        isIconOnly
        size="sm"
        onPress={() => {
          setIsBlurred(!isBlurred);
        }}
      >
        {isBlurred ? (
          <FiEyeOff className="text-base text-default-500 pointer-events-none" />
        ) : (
          <FiEye className="text-base text-default-500 pointer-events-none" />
        )}
      </Button>
    </Tooltip>
  );
}
