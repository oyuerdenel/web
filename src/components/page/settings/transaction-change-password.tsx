"use client";

import { Input } from "@/components/atom";
import { Button } from "@heroui/react";

export default function TransactionChangePassword() {
    return (
        <>
            <div className=" mx-10 shadow-xl rounded-lg w-[35rem]">
                <div className="bg-content2 text-neutral-200 rounded-tl-lg rounded-tr-lg h-[9rem] p-6">
                    <p className="mb-4"> - Та өөрийн гүйлгээний нууц үгийн аюулгүй, найдвартай байдлыг хангаж гүйлгээний нууц үгээ хагас жил бүр сольж байх нь тохиромжтой юм.</p>
                    <p> - Нууц үг нь том жижиг латин үсэг, араб тоо, тэмдэгтээс бүрдсэн 8-20 хүртэлх урттай байх хэрэгтэй.</p>
                </div>

                <div className="flex flex-col gap-2 p-10">
                    <Input
                        isRequired
                        name="currentTransactionPassword"
                        label="Одоогийн гүйлгээний нууц үг"
                        placeholder=" "
                        // onChange={handleChange}
                        autoComplete="off"
                    />
                    <Input
                        isRequired
                        name="newTransactionPassword"
                        label="Шинэ гүйлгээний нууц үг"
                        placeholder=" "
                        // onChange={handleChange}
                        autoComplete="off"
                    />
                    <Input
                        isRequired
                        name="RepeatTransactionPassword"
                        label="Шинэ гүйлгээний нууц үг давтах"
                        placeholder=" "
                        // onChange={handleChange}
                        autoComplete="off"
                    />
                    <Button
                        className="flex-1 p-3"
                        color="primary"
                        // onPress={handleOnPress}
                    >
                        Хадгалах
                    </Button>
                </div>
            </div>
        </>
    )
}