"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/context/SidebarContext";
import {
  GridIcon,
  TableIcon,
  DocsIcon,
  BellIcon,
  UserCircleIcon,
  GroupIcon,
  LockIcon,
  BoxCubeIcon,
  ListIcon,
  ShootingStarIcon,
  PlugInIcon,
  TaskIcon,
  HorizontaLDots,
} from "@/icons";
import { useAuth } from "@/lib/auth-context";
import { useSystemSettings, logoUrl } from "@/lib/hooks/use-settings";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path: string;
};

const NAV_ITEMS: NavItem[] = [
  { icon: <GridIcon />, name: "Dashboard", path: "/dashboard" },
  { icon: <TableIcon />, name: "Tiket", path: "/tickets" },
  { icon: <DocsIcon />, name: "FAQ", path: "/faq" },
  { icon: <BellIcon />, name: "Notifikasi", path: "/notifications" },
  { icon: <UserCircleIcon />, name: "Profil", path: "/profile" },
];

const ADMIN_NAV_ITEMS: NavItem[] = [
  { icon: <GroupIcon />, name: "Kelola User", path: "/admin/users" },
  { icon: <LockIcon />, name: "Kelola Role", path: "/admin/roles" },
  { icon: <BoxCubeIcon />, name: "Kelola Division", path: "/admin/divisions" },
  { icon: <ListIcon />, name: "Kelola Kategori", path: "/admin/categories" },
  { icon: <ShootingStarIcon />, name: "Semua Rating", path: "/admin/ratings" },
  { icon: <TaskIcon />, name: "Log Aktivitas", path: "/admin/logs" },
  { icon: <PlugInIcon />, name: "Pengaturan", path: "/admin/settings" },
];

const AGENT_NAV_ITEMS: NavItem[] = [
  { icon: <ListIcon />, name: "Kelola Kategori", path: "/admin/categories" },
  { icon: <ShootingStarIcon />, name: "Rating Saya", path: "/ratings" },
];

const AGENT_ROLE_CODES = ["IT", "AKADEMIK", "BUSP"];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const { user } = useAuth();
  const { data: settings } = useSystemSettings();
  const isAdmin = user?.role === "ADMIN";
  const isAgent = !!user?.role && AGENT_ROLE_CODES.includes(user.role);
  const customLogo = logoUrl(settings?.logoPath);

  const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);
  const showText = isExpanded || isHovered || isMobileOpen;

  const renderItems = (items: NavItem[]) => (
    <ul className="flex flex-col gap-4">
      {items.map((nav) => (
        <li key={nav.path}>
          <Link
            href={nav.path}
            className={`menu-item group ${
              isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
            } ${!isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"}`}
          >
            <span className={isActive(nav.path) ? "menu-item-icon-active" : "menu-item-icon-inactive"}>
              {nav.icon}
            </span>
            {showText && <span className="menu-item-text">{nav.name}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200
        ${isExpanded || isMobileOpen ? "w-[290px]" : isHovered ? "w-[290px]" : "w-[90px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"}`}>
        <Link href="/dashboard" className="flex items-center gap-2">
          {customLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={customLogo} alt="USNI Helpdesk" width={32} height={32} className="size-8 object-contain" />
          ) : (
            <Image src="/images/logo/logo-icon.svg" alt="USNI Helpdesk" width={32} height={32} />
          )}
          {showText && <span className="text-lg font-semibold text-gray-800 dark:text-white/90">USNI Helpdesk</span>}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                }`}
              >
                {showText ? "Menu" : <HorizontaLDots />}
              </h2>
              {renderItems(NAV_ITEMS)}
            </div>
            {isAgent && (
              <div>
                <h2
                  className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                    !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                  }`}
                >
                  {showText ? "Agen" : <HorizontaLDots />}
                </h2>
                {renderItems(AGENT_NAV_ITEMS)}
              </div>
            )}
            {isAdmin && (
              <div>
                <h2
                  className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                    !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                  }`}
                >
                  {showText ? "Admin" : <HorizontaLDots />}
                </h2>
                {renderItems(ADMIN_NAV_ITEMS)}
              </div>
            )}
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
