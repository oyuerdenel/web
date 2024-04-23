"use client";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useContext } from "react";
import { useSensitivity } from "../context/sensitivity";
import { Button } from "../atom";

export default function SensitivityToggle({ ...props }) {
  const { isBlurred, setIsBlurred } = useSensitivity();
  return (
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
  );
}
