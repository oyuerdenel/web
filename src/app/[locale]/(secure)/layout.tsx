import { ThemeSwitcher, TokenTimer } from "@/components";
import SideNav from "@/components/nav";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full">
      <div className="w-screen">
        <ThemeSwitcher />
        <TokenTimer />
      </div>
      <div className="w-full flex-none md:w-64">
        <SideNav />
      </div>
      <div className="min-h-full container mx-auto bg-default-100">
        {children}
      </div>
    </div>
  );
}