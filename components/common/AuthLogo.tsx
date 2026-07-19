"use client";

import Image from "next/image";
import { useSystemSettings, logoUrl } from "@/lib/hooks/use-settings";

export function AuthLogo() {
  const { data: settings } = useSystemSettings();
  const customLogo = logoUrl(settings?.logoPath);

  if (customLogo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img width={56} height={56} src={customLogo} alt="USNI Helpdesk" className="size-14 object-contain" />;
  }

  return <Image width={56} height={56} src="/images/logo/logo-icon.svg" alt="USNI Helpdesk" />;
}
