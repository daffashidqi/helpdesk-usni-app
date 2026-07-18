"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { BellIcon } from "@/icons";
import { useMarkNotificationRead, useNotifications } from "@/lib/hooks/use-notifications";

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const { data } = useNotifications({ limit: 8 });
  const markRead = useMarkNotificationRead();

  const items = data?.items ?? [];
  const unreadCount = items.filter((n) => !n.isRead).length;

  function toggleDropdown() {
    setIsOpen((prev) => !prev);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  const handleItemClick = (id: string, isRead: boolean, relatedTicketId: string | null) => {
    closeDropdown();
    if (!isRead) markRead.mutate(id);
    if (relatedTicketId) router.push(`/tickets/${relatedTicketId}`);
  };

  return (
    <div className="relative">
      <button
        className="relative dropdown-toggle flex items-center justify-center text-gray-500 transition-colors bg-white border border-gray-200 rounded-full hover:text-gray-700 h-11 w-11 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
        onClick={toggleDropdown}
      >
        {unreadCount > 0 && (
          <span className="absolute right-0 top-0.5 z-10 h-2 w-2 rounded-full bg-orange-400 flex">
            <span className="absolute inline-flex w-full h-full bg-orange-400 rounded-full opacity-75 animate-ping"></span>
          </span>
        )}
        <BellIcon />
      </button>
      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute -right-[240px] mt-[17px] flex h-[480px] w-[350px] flex-col rounded-2xl border border-gray-200 bg-white/90 backdrop-blur-md p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark/90 sm:w-[361px] lg:right-0"
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100 dark:border-gray-700">
          <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Notifikasi</h5>
          <button
            onClick={toggleDropdown}
            className="text-gray-500 transition dropdown-toggle dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            &times;
          </button>
        </div>
        <ul className="flex flex-col h-auto overflow-y-auto custom-scrollbar">
          {items.length === 0 && (
            <li className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">
              Belum ada notifikasi
            </li>
          )}
          {items.map((n) => (
            <li key={n.id}>
              <DropdownItem
                onItemClick={() => handleItemClick(n.id, n.isRead, n.relatedTicketId)}
                className="flex gap-3 rounded-lg border-b border-gray-100 p-3 px-4.5 py-3 hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-white/5"
              >
                <span className="relative mt-1 block h-2 w-2 shrink-0 rounded-full">
                  <span className={`block h-2 w-2 rounded-full ${n.isRead ? "bg-gray-300" : "bg-brand-500"}`} />
                </span>
                <span className="block">
                  <span className="mb-1 block text-theme-sm text-gray-800 dark:text-white/90 font-medium">
                    {n.title}
                  </span>
                  <span className="block text-theme-xs text-gray-500 dark:text-gray-400">{n.message}</span>
                  <span className="mt-1 flex items-center gap-2 text-gray-400 text-theme-xs dark:text-gray-500">
                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: localeId })}
                  </span>
                </span>
              </DropdownItem>
            </li>
          ))}
        </ul>
        <Link
          href="/notifications"
          onClick={closeDropdown}
          className="block px-4 py-2 mt-3 text-sm font-medium text-center text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
        >
          Lihat Semua Notifikasi
        </Link>
      </Dropdown>
    </div>
  );
}
