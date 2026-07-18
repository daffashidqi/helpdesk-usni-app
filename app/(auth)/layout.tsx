import Image from "next/image";
import Link from "next/link";
import GridShape from "@/components/common/GridShape";
import { ThemeToggleButton } from "@/components/common/ThemeToggleButton";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative p-6 bg-white z-1 dark:bg-gray-900 sm:p-0">
      <div className="relative flex lg:flex-row w-full h-screen justify-center flex-col dark:bg-gray-900 sm:p-0">
        {children}
        <div className="lg:w-1/2 w-full h-full bg-brand-950 dark:bg-white/5 lg:grid items-center hidden">
          <div className="relative items-center justify-center flex z-1">
            <GridShape />
            <div className="flex flex-col items-center max-w-xs">
              <Link href="/dashboard" className="mb-4 flex items-center gap-3">
                <Image width={56} height={56} src="/images/logo/logo-icon.svg" alt="USNI Helpdesk" />
                <span className="text-2xl font-semibold text-white">USNI Helpdesk</span>
              </Link>
              <p className="text-center text-gray-400 dark:text-white/60">
                Sistem Helpdesk Ticketing Universitas Satya Negara Indonesia
              </p>
            </div>
          </div>
        </div>
        <div className="fixed bottom-6 right-6 z-50 hidden sm:block">
          <ThemeToggleButton />
        </div>
      </div>
    </div>
  );
}
