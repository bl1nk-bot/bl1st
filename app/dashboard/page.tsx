import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import UsageMap from "@/components/UsageMap";
import ThreadList from "@/components/ThreadList";

export default async function DashboardPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent mb-4">
            Gist Intelligence Dashboard
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Monitor platform usage and manage unresolved threads
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div>
            <UsageMap />
          </div>
          
          <div>
            <ThreadList />
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 border-0">
          <h2 className="text-2xl font-semibold mb-6">All Discussion Threads</h2>
          <ThreadList showForm={false} />
        </div>
      </div>
    </div>
  );
}