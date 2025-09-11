"use client";

import { Input } from "@/components/atom";
import { SettingsFormSchema } from "@/types/settings";
import { Button } from "@heroui/react";
import { useState } from "react";

export default function ChangePassword() {

    const [errors, setErrors] = useState<ZodError[] | undefined>(undefined);

    const [formData, setFormData] = useState({
        password: '',
        newPassword: '',
        repeatPassword: ''

    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };
    const handleOnPress = () => {
        const parse = SettingsFormSchema.safeParse({
            formData:{
                ...formData,
            }
        });
        if(!parse.success){
            setErrors(parse.error.errors as ZodError[])
        }
        else {
            
        }
    }
    return (
        <>
            <div className="mx-10 shadow-xl rounded-lg">
                <div className="bg-content2 text-neutral-200 rounded-tl-lg rounded-tr-lg h-[9rem] p-6">
                    <p className="mb-4"> - Та өөрийн гүйлгээний нууц үгийн аюулгүй, найдвартай байдлыг хангаж гүйлгээний нууц үгээ хагас жил бүр сольж байх нь тохиромжтой юм.</p>
                    <p> - Нууц үг нь том жижиг латин үсэг, араб тоо, тэмдэгтээс бүрдсэн 8-20 хүртэлх урттай байх хэрэгтэй.</p>
                </div>
                <div className="flex flex-col gap-2 p-10">
                    <Input
                        isRequired
                        name="password"
                        label="Одоогийн нэвтрэх нууц үг"
                        placeholder=" "
                        onChange={handleChange}
                        value={formData.password}
                        autoComplete="off"
                        isInvalid={!!getError('formData', 'password', errors)}
                        errorMessage={
                            getError('formData', 'password', errors)
                                ? "Одоогийн нууц үг оруулах"
                                : undefined
                        }
                    />
                    <Input
                        isRequired
                        name="newPassword"
                        label="Шинэ нууц үг"
                        placeholder=" "
                        onChange={handleChange}
                        value={formData.newPassword}
                        autoComplete="off"
                        isInvalid={!!getError('formData', 'newPassword', errors)}
                        errorMessage={
                            getError('formData', 'newPassword', errors)
                                ? "Шинэ нууц үг оруул"
                                : undefined
                        }
                    />
                    <Input
                        isRequired
                        name="repeatPassword"
                        label="Шинэ нууц үг давтах"
                        placeholder=" "
                        onChange={handleChange}
                        value={formData.repeatPassword}
                        autoComplete="off"
                        isInvalid={!!getError('formData', 'repeatPassword', errors)}
                        errorMessage={
                            getError('formData', 'repeatPassword', errors)
                                ? "Шинэ нууц үг давтах"
                                : undefined
                        }
                    />
                    <Button
                        className="flex-1 p-3"
                        color="primary"
                        onPress={handleOnPress}
                    >
                        Хадгалах
                    </Button>
                </div>
            </div>
        </>
    )
}
type ZodError = {
    code: string;
    minimum: number;
    type: string;
    inclusive: boolean;
    exact: boolean;
    message: string;
    path: string[];
};

function getError(name: string, subName: string, errors: ZodError[] | undefined) {
    if (!errors) return;
    return errors.find((error) =>
        JSON.stringify(error.path) === JSON.stringify([name, subName])
    )
}
