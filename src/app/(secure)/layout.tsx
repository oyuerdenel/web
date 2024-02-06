import { ThemeSwitcher } from "@/components/theme-switcher";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full">
      <div className="w-screen">
        <ThemeSwitcher />
      </div>
      <div className="min-h-full container mx-auto bg-default-100">
        {children}
      </div>
    </div>
  );
}