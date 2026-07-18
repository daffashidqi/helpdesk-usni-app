import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default async function RootPage() {
  const cookieStore = await cookies();
  const hasSession = cookieStore.has("hs_session");
  redirect(hasSession ? "/dashboard" : "/login");
}
