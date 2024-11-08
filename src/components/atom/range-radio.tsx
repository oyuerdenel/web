import {useRadio, VisuallyHidden} from "@nextui-org/react";
import { cn } from "@/lib/tailwindUtils";
export const RangeRadio = ({className,...props}:any) => {
    const {
        Component,
        children,
        isSelected,
        description,
        getBaseProps,
        getInputProps,
        getLabelProps,
        getLabelWrapperProps,
    } = useRadio(props);

    return (
        <Component
            {...getBaseProps()}
            data-selected={isSelected ? "true" : undefined}
            className={cn(
                "group bg-content2",
                "cursor-pointer rounded-lg border-1 border-content3 flex justify-center items-center p-sm",
                "data-[selected=true]:border-0 data-[selected=true]:border-b-1 data-[selected=true]:border-b-primary-300", 
                className
            )}
        >
        <VisuallyHidden>
            <input {...getInputProps()} />
        </VisuallyHidden>
        <div {...getLabelWrapperProps()}>
            {children && 
                <span
                    data-selected={isSelected ? "true" : undefined}
                    {...getLabelProps()} 
                    className={cn("text-base font-semibold","data-[selected=true]:text-primary-300", )}
                >
                    {children}
                </span>}
        </div>
        </Component>
    );
};