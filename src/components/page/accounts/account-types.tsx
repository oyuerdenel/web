"use client";
import {
  LuBarChart3,
  LuCopy,
  LuFileText,
  LuPencil,
  LuSend,
} from "react-icons/lu";
import { useRouter } from "next/navigation";
import CreateAccountCard from "./account-card-create";
export function AccountTypeCheckin() {
  var router = useRouter();
  return (
    <CreateAccountCard
      onClick={() => {
        router.replace("https://www.ebogdbank.com/accSall/accSallType");
      }}
      buttonName="Данс нээх"
      title="Онлайнаар данс нээх"
      description="Богд Банкны Мобайл банкыг ашиглан хүссэн газраас банкны бүх үйлчилгээг түргэн шуурхай авах боломжтой."
    />
  );
}
export function AccountTypeLoan() {
  var router = useRouter();
  return (
    <CreateAccountCard
      onClick={ () => {
        router.replace("https://www.ebogdbank.com/loanInfo/page");
      }}
      buttonName="Зээл авах"
      title="Онлайнаар зээл авах"
      description="Богд банк Таны санхүүгийн бүх төрлийн хэрэгцээ шаардлагад нийцсэн зээлийн бүтээгдэхүүн үзүүлж байна."
    />
  );
}
export function AccountTypeSaving() { 
  var router = useRouter();
  return (
    <CreateAccountCard
      onClick={() => {
        router.replace("https://www.ebogdbank.com/savings/savingsSallType");
      }}
      buttonName="Хадгаламж нээх"
      title="Онлайнаар хадгаламж нээх"
      description="Богд банк Таны санхүүгийн шаардлагад нийцсэн зээлийн бүтээгдэхүүн, үйлчилгээг түргэн шуурхай үзүүлж байна."
    />
  );
}

