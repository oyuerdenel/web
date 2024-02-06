import { ThemeSwitcher } from "@/components/theme-switcher";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="">
      <div className="w-screen">
        <ThemeSwitcher />
      </div>
      <div className="h-screen container mx-auto bg-default-100">
        {children}
      </div>
    </div>
  );
}