import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { HomePage } from "@/components/home/HomePage";

export default async function RootPage() {
  const cookieStore = await cookies();
  const hasSession = cookieStore.has("hs_session");
  if (hasSession) {
    redirect("/dashboard");
  }
  return <HomePage />;
}
