"use client";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useContext } from "react";
import { useSensitivity } from "../context/sensitivity";
import { Button } from "../atom";

export default function SensitivityToggle({ ...props }) {
  const { isBlurred, setIsBlurred } = useSensitivity();
  console.log("sensitivity toggle", isBlurred, setIsBlurred);
  return (
    <Button
      isIconOnly
      onPress={() => {
        setIsBlurred(!isBlurred);
      }}
    >
      {isBlurred ? (
        <FiEyeOff className="text-2xl text-default-400 pointer-events-none" />
      ) : (
        <FiEye className="text-2xl text-default-400 pointer-events-none" />
      )}
    </Button>
  );
}
