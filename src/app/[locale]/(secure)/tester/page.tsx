import React from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Button,
  Input,
  useDisclosure,
} from "@nextui-org/react";

export default function App() {
  return (
    <Popover placement="bottom" showArrow offset={10}>
      <PopoverTrigger>
        <Button color="primary">Customize</Button>
      </PopoverTrigger>
      <PopoverContent className="w-[240px]">
        {(onClose) => (
          <>
            <p className="text-small font-bold text-foreground">Dimensions</p>
            <div className="mt-2 flex flex-col gap-2 w-full">
              <Button onPress={() => onClose}></Button>
              <Input
                defaultValue="300px"
                label="Max. width"
                size="sm"
                variant="bordered"
              />
              <Input
                defaultValue="24px"
                label="Height"
                size="sm"
                variant="bordered"
              />
              <Input
                defaultValue="30px"
                label="Max. height"
                size="sm"
                variant="bordered"
              />
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
