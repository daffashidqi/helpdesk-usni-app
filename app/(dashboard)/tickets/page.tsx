"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "@/icons";
import { Search } from "lucide-react";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs/Tabs";
import LinkButton from "@/components/ui/button/LinkButton";
import { TicketCard } from "@/components/tickets/ticket-card";
import { useAuth } from "@/lib/auth-context";
import { useCategories } from "@/lib/hooks/use-categories";
import { useDivisions } from "@/lib/hooks/use-divisions";
import { apiClient } from "@/lib/api-client";
import { buildQueryString, queryKeys } from "@/lib/query-keys";
import type { ListResponse, Ticket, TicketStatus, TicketUrgency } from "@/lib/types";

type TicketsResponse = ListResponse<Ticket>;

const AGENT_CODES = ["IT", "AKADEMIK", "BUSP"];

const URGENCY_OPTIONS = [
  { value: "all", label: "Semua Urgency" },
  { value: "LOW", label: "Low" },
  { value: "NORMAL", label: "Normal" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

function TicketFilters({
  search,
  onSearch,
  urgency,
  onUrgency,
  categoryId,
  onCategoryId,
  divisionId,
  onDivisionId,
  showDivisionFilter,
}: {
  search: string;
  onSearch: (v: string) => void;
  urgency: string;
  onUrgency: (v: string) => void;
  categoryId: string;
  onCategoryId: (v: string) => void;
  divisionId?: string;
  onDivisionId?: (v: string) => void;
  showDivisionFilter?: boolean;
}) {
  const { data: categories } = useCategories();
  const { data: divisions } = useDivisions();

  const categoryOptions = [
    { value: "all", label: "Semua Kategori" },
    ...(categories?.map((c) => ({ value: c.id, label: c.name })) ?? []),
  ];
  const divisionOptions = [
    { value: "all", label: "Semua Division" },
    ...(divisions?.map((d) => ({ value: d.id, label: d.name })) ?? []),
  ];

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
        <Input
          placeholder="Cari judul atau nomor tiket..."
          className="pl-10"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      <div className="sm:w-48">
        <Select options={categoryOptions} value={categoryId} onChange={onCategoryId} />
      </div>
      <div className="sm:w-40">
        <Select options={URGENCY_OPTIONS} value={urgency} onChange={onUrgency} />
      </div>
      {showDivisionFilter && onDivisionId && (
        <div className="sm:w-48">
          <Select options={divisionOptions} value={divisionId} onChange={onDivisionId} />
        </div>
      )}
    </div>
  );
}

function TicketGrid({ tickets, isLoading }: { tickets: Ticket[]; isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-36 w-full" />
        ))}
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-gray-300 py-16 text-center dark:border-gray-700">
        <p className="font-medium text-gray-800 dark:text-white/90">Belum ada tiket</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Buat tiket pertama kamu untuk mulai melacak permintaan.
        </p>
        <LinkButton href="/tickets/new" size="sm" className="mt-2">
          Buat Tiket
        </LinkButton>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tickets.map((ticket) => (
        <TicketCard key={ticket.id} ticket={ticket} />
      ))}
    </div>
  );
}

export default function TicketsPage() {
  const { user } = useAuth();
  const roleCode = user?.role;
  const isAgent = roleCode ? AGENT_CODES.includes(roleCode) : false;
  const isAdmin = roleCode === "ADMIN";
  const isPelapor = roleCode === "PELAPOR";

  const [search, setSearch] = useState("");
  const [urgency, setUrgency] = useState("all");
  const [categoryId, setCategoryId] = useState("all");
  const [divisionId, setDivisionId] = useState("all");
  const [pelaporTab, setPelaporTab] = useState("ALL");
  const [agentTab, setAgentTab] = useState("POOL");

  const baseParams = useMemo(
    () => ({
      search: search || undefined,
      urgency: urgency !== "all" ? (urgency as TicketUrgency) : undefined,
      categoryId: categoryId !== "all" ? categoryId : undefined,
      divisionId: isAdmin && divisionId !== "all" ? divisionId : undefined,
      limit: 60,
    }),
    [search, urgency, categoryId, divisionId, isAdmin]
  );

  const agentParams = useMemo(() => {
    if (!isAgent) return baseParams;
    if (agentTab === "MINE") {
      return { ...baseParams, assignedToId: user?.id };
    }
    // Pool berisi tiket yang belum di-assign, baik yang baru dibuat (OPEN)
    // maupun yang dibuka kembali oleh pelapor (REOPENED) — status difilter
    // di client karena backend hanya menerima satu nilai status per query.
    return baseParams;
  }, [agentTab, baseParams, isAgent, user?.id]);

  const params = isAgent ? agentParams : baseParams;

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.tickets(params),
    queryFn: () => apiClient.get<TicketsResponse>(`/tickets${buildQueryString(params)}`),
  });

  let tickets = data?.items ?? [];

  if (isAgent && agentTab === "POOL") {
    tickets = tickets.filter((t) => !t.assignedToId && (t.status === "OPEN" || t.status === "REOPENED"));
  }

  if (isPelapor && pelaporTab !== "ALL") {
    const map: Record<string, TicketStatus[]> = {
      OPEN: ["OPEN"],
      IN_PROGRESS: ["IN_PROGRESS", "PENDING"],
      DONE: ["RESOLVED", "CLOSED", "REOPENED"],
    };
    tickets = tickets.filter((t) => map[pelaporTab]?.includes(t.status));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">Tiket</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {isPelapor && "Daftar tiket yang kamu buat"}
            {isAgent && "Kelola tiket di divisi kamu"}
            {isAdmin && "Semua tiket di seluruh divisi"}
          </p>
        </div>
        <LinkButton href="/tickets/new" size="sm" startIcon={<PlusIcon />}>
          Buat Tiket
        </LinkButton>
      </div>

      {isPelapor && (
        <Tabs value={pelaporTab} onValueChange={setPelaporTab}>
          <TabsList>
            <TabsTrigger value="ALL">Semua</TabsTrigger>
            <TabsTrigger value="OPEN">Belum Ditangani</TabsTrigger>
            <TabsTrigger value="IN_PROGRESS">Sedang Diproses</TabsTrigger>
            <TabsTrigger value="DONE">Selesai</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      {isAgent && (
        <Tabs value={agentTab} onValueChange={setAgentTab}>
          <TabsList>
            <TabsTrigger value="POOL">Pool Divisi Saya</TabsTrigger>
            <TabsTrigger value="MINE">Tiket Saya</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      <TicketFilters
        search={search}
        onSearch={setSearch}
        urgency={urgency}
        onUrgency={setUrgency}
        categoryId={categoryId}
        onCategoryId={setCategoryId}
        divisionId={divisionId}
        onDivisionId={setDivisionId}
        showDivisionFilter={isAdmin}
      />

      <TicketGrid tickets={tickets} isLoading={isLoading} />
    </div>
  );
}
