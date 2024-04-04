"use client";
import { ThemeSwitcher } from "@/components";
import React from "react";
import {
  Button,
  Checkbox,
  Link,
  User,
  Chip,
  cn,
  Input,
  RadioGroup,
  Radio,
  Tabs,
  Tab,
  Select,
} from "@nextui-org/react";
import { useTheme } from "next-themes";

export default function ThemePage() {
  const [selectedTheme, setSelectedTheme] = React.useState("corp");
  const [isSelected, setIsSelected] = React.useState(false);

  const user = {
    name: "Junior Garcia",
    avatar: "https://avatars.githubusercontent.com/u/30373425?v=4",
    username: "jrgarciadev",
    url: "https://twitter.com/jrgarciadev",
    role: "Software Developer",
    status: "Active",
  };

  const colors = ["default", "primary", "secondary"];

  const { theme, setTheme } = useTheme();
  console.log("localStorage.getItem('theme')", localStorage.getItem("theme"));

  return (
    <div className="flex h-full flex-col items-center justify-center">
      <select
        value={theme}
        onChange={(e) => {
          console.log("e.target.value: ", e.target.value);
          console.log(
            "localStorage.getItem('theme')",
            localStorage.getItem("theme")
          );

          //setTheme(e.target.value)
        }}
      >
        <option value="corp">Байгууллага</option>
        <option value="citizen">Иргэн</option>
      </select>

      <RadioGroup
        orientation="horizontal"
        defaultValue="corp"
        value={selectedTheme}
        onValueChange={setSelectedTheme}
      >
        <Radio value="corp">Байгууллага</Radio>
        <Radio value="citizen">Иргэн</Radio>
      </RadioGroup>
      <p className="text-default-500 text-small">Selected: {selectedTheme}</p>
      <span className="float-right mb-10 mt-5">
        <ThemeSwitcher themeType={selectedTheme} />
      </span>

      <div className="flex flex-wrap gap-4 items-center">
        <Button color="default">Default</Button>
        <Button color="primary" radius="sm" className="text-small">
          Primary
        </Button>
        <Button color="secondary" radius="md">
          Secondary
        </Button>
        <Button className="bg-bogdPrimary text-white" radius="md">
          Bogd Primary Button
        </Button>
        <Button className="bg-bogdSecondary text-white" radius="md">
          Bogd Secondary Button
        </Button>
        <Button color="success">Success</Button>
        <Button color="warning">Warning</Button>
        <Button color="danger">Danger</Button>
      </div>

      <br></br>
      <div className="flex flex-wrap inline-flex w-full max-w-screen-md">
        <h1>
          Хүүхдийн мөнгөн тэтгэмж хүлээн авдаг иргэддээ зориулж, богд банк нь 3
          сарын турш 10%-ийн урамшууллыг буцаан олгох аяныг зарлалаа.
        </h1>
        <p className="justify-between text-justify mt-5">
          Энэхүү урамшуулал нь 2024 оны 3,4,5 дугаар сарын аль нэг сараас эхлэн
          Богд банкны хүүхдийн харилцах данс эсвэл хүүхдийн хугацаатай
          хадгаламждаа анх удаа Хүүхдийн мөнгөн тэтгэмжээ шууд хүлээн авсан
          тохиолдолд Богд банкнаас тус харилцагчдадаа хүүхдийн мөнгөн тэтгэмжийн
          дүнгийн 10%-ийг буцаан олгох юм. Урамшуулалт аянд хамрагдах нөхцөл: a)
          Хүүхдийн мөнгөн тэтгэмжээ Богд банкны хүүхдийн нэрийн харилцах данс
          эсвэл хүүхдийн картын харилцах дансандаа шууд хүлээн авсан тохиолдолд:
          Хүүхдийн мөнгөн тэтгэмжийн дүнгийн 10% -ийг 1 удаа олгоно. b) Хүүхдийн
          мөнгөн тэтгэмжээ Богд банкны жилийн 14.2%-ийн хүүтэй “Итгэл” Хүүхдийн
          хугацаатай хадгаламждаа шууд хүлээн авсан тохиолдолд: 3 сарын турш орж
          ирсэн Хүүхдийн мөнгөн тэтгэмжийн дүнгийн 10%-ийг 3 удаа сар болгон
          олгоно. Хэрэв та Богд банкны харилцагч хараахан болж амжаагүй байгаа
          бол өөрт ойрхон байрлах салбар тооцооны төвд ирж, дансаа нээлгэн
          урамшуулалт аяндаа хамрагдах боломжтой.
        </p>
      </div>

      <br></br>
      <Checkbox
        aria-label={user.name}
        classNames={{
          base: cn(
            "inline-flex w-full max-w-md bg-content1",
            "hover:bg-content2 items-center justify-start",
            "cursor-pointer rounded-lg gap-2 p-4 border-2 border-transparent",
            "data-[selected=true]:border-primary"
          ),
          label: "w-full",
        }}
        isSelected={isSelected}
        onValueChange={setIsSelected}
      >
        <div className="w-full flex justify-between gap-2">
          <User
            avatarProps={{ size: "md", src: user.avatar }}
            description={
              <Link isExternal href={user.url} size="sm">
                @{user.username}
              </Link>
            }
            name={user.name}
          />
          <div className="flex flex-col items-end gap-1">
            <span className="text-tiny text-default-500">{user.role}</span>
            <Chip color="success" size="sm" variant="flat">
              {user.status}
            </Chip>
          </div>
        </div>
      </Checkbox>

      <br></br>
      <Tabs color="primary" radius="full">
        <Tab id="tab1" title="Иргэн">
          Content of Tab 1
        </Tab>
        <Tab id="tab2" title="Байгууллага">
          Content of Tab 2
        </Tab>
        <Tab id="tab3" title="Tab 3">
          Content of Tab 3
        </Tab>
      </Tabs>
      <br></br>

      <div className="container mx-auto flex justify-center items-center h-screen">
        <div className="w-full max-w-md">
          <Tabs >
            <Tab id="login" title="Иргэн">
              <div className="mt-6">
                <Input
                  label="Email"
                  placeholder="Enter your email"
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Enter your password"
                  className="mt-4"
                />
                <Button
                  className="mt-4 w-full"
                >
                  Нэвтрэх
                </Button>
              </div>
            </Tab>
            <Tab id="register" title="Байгууллага">
              <div className="mt-6">
                <Input
                  label="Email"
                  placeholder="Enter your email"
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Enter your password"
                  className="mt-4"
                />
                <Button
                  className="mt-4 w-full"
                >
                  Нэвтрэх
                </Button>
              </div>
            </Tab>
          </Tabs>
        </div>
      </div>
      <Checkbox>Checkbox</Checkbox>

      <div className="w-full flex flex-row flex-wrap gap-4">
        {colors.map((color) => (
          <Input
            key={color}
            type="email"
            label="Email"
            placeholder="Enter your email"
            defaultValue="junior@nextui.org"
            className="max-w-[220px]"
          />
        ))}
      </div>
    </div>
  );
}
