import { createClient } from "@/lib/supabase-server";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";
import DashboardClient from "@/components/dashboard-client";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  console.log("Dashboard - User check:", { user: user?.id, error: userError });

  // Also check session
  const {
    data: { session },
  } = await supabase.auth.getSession();
  console.log("Dashboard - Session check:", {
    hasSession: !!session,
    hasAccessToken: !!session?.access_token,
    hasProviderToken: !!session?.provider_token,
  });

  if (!user) {
    console.log("Dashboard - No user found, redirecting to login");
    redirect("/login");
  }

  // Fetch user profile from the profiles table
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError) {
    console.error("Profile fetch error:", profileError);
  }

  const handleLogout = async () => {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Greencord Dashboard</h1>
          <form action={handleLogout}>
            <Button
              variant="outline"
              className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
            >
              Logout
            </Button>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        <DashboardClient user={user} profile={profile} />
      </main>
    </div>
  );
}
