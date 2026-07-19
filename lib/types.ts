export interface Role {
  id: string;
  code: string;
  name: string;
  isSystem: boolean;
}

export interface Division {
  id: string;
  code: string;
  name: string;
  isSystem: boolean;
}

export interface SystemSettings {
  logoPath: string | null;
  faviconPath: string | null;
}

// /auth/login and /auth/me return role/division as plain code strings (JWT
// snapshot), unlike every other endpoint which embeds the full Role/Division
// record — see docs/API.md "Catatan role/JWT".
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  division: string | null;
  isActive?: boolean;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  division: Division | null;
  isActive: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  divisionId: string;
  division: Division;
  slaHours: number;
  defaultUrgency: TicketUrgency;
  isActive: boolean;
}

export type TicketUrgency = "LOW" | "NORMAL" | "HIGH" | "CRITICAL";

export type TicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "PENDING"
  | "RESOLVED"
  | "CLOSED"
  | "REOPENED";

export interface TicketAttachment {
  id: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
}

export interface TicketComment {
  id: string;
  content: string;
  isInternal: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface TicketHistory {
  id: string;
  action: string;
  fromValue?: string | null;
  toValue?: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface TicketRating {
  id: string;
  score: number;
  feedback: string | null;
  createdAt: string;
}

export interface RatingListItem {
  id: string;
  score: number;
  feedback: string | null;
  createdAt: string;
  ticket: {
    id: string;
    ticketNumber: string;
    title: string;
    division: { id: string; name: string };
    category: { id: string; name: string };
    createdBy: { id: string; name: string; email: string };
    assignedTo: { id: string; name: string; email: string } | null;
  };
}

export interface LogListItem {
  id: string;
  action: string;
  fromValue: string | null;
  toValue: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string } | null;
  ticket: { id: string; ticketNumber: string; title: string };
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  urgency: TicketUrgency;
  status: TicketStatus;
  categoryId: string;
  category: Category;
  divisionId: string;
  division: Division;
  createdById: string;
  createdBy: { id: string; name: string; email: string };
  assignedToId: string | null;
  assignedTo: { id: string; name: string; email: string } | null;
  slaDeadline: string;
  slaBreached: boolean;
  resolvedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
  attachments?: TicketAttachment[];
  comments?: TicketComment[];
  histories?: TicketHistory[];
  rating?: TicketRating | null;
}

export interface FaqArticle {
  id: string;
  title: string;
  content: string;
  divisionId: string | null;
  division: Division | null;
  isPublished: boolean;
  showOnHomepage: boolean;
  viewCount: number;
  authorId: string;
  author: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  relatedTicketId: string | null;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ListResponse<T> {
  items: T[];
  pagination: Pagination;
}

export interface FaqListResponse extends ListResponse<FaqArticle> {
  homepageCount: number;
  maxHomepageFaq: number;
}

export interface DashboardSummary {
  total: number;
  byStatus: { status: TicketStatus; total: number }[];
  byDivision?: { divisionId: string; divisionName: string; total: number }[];
  createdToday: number;
  createdThisWeek: number;
  createdThisMonth: number;
}

export interface DashboardMttr {
  mttrHours: number;
  sampleSize: number;
}

export interface DashboardSlaBreach {
  totalResolved: number;
  breached: number;
  breachRatePercent: number;
}

export interface DashboardCsat {
  averageScore: number;
  totalRatings: number;
  latestRatings: {
    score: number;
    feedback: string | null;
    createdAt: string;
    ticketNumber: string;
    ticketTitle: string;
    reporterName: string;
  }[];
}

export const ROLE_CODES = {
  ADMIN: "ADMIN",
  IT: "IT",
  AKADEMIK: "AKADEMIK",
  BUSP: "BUSP",
  PELAPOR: "PELAPOR",
} as const;

export const AGENT_ROLE_CODES: string[] = [
  ROLE_CODES.IT,
  ROLE_CODES.AKADEMIK,
  ROLE_CODES.BUSP,
];
