import { Input } from "@/components/atom";
import { InputProps } from "@nextui-org/react";

export default function FilterInput({
    size = "sm",
    radius = "lg",
    change = false,
    ...props
}: InputProps & {
    change?:boolean
}) {
    return (
        //@ts-ignore
        <Input
            {...props}
            size={size}
            radius={radius}
            className={`border border-content3 rounded-lg ${change&&"border-0 border-b-1 border-b-primary-300"}`}
            classNames={{ input: "!text-content6 text-center text-md font-medium" }}

        />
    );
}