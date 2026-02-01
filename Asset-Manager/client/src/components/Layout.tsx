import { Sidebar } from "./Sidebar";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect logic handled by route or auth hook usually, 
    // but here we just render children (Login page likely)
    return <div className="h-screen w-screen bg-background" dir="rtl">{children}</div>;
  }

  return (
    <div className="flex h-screen bg-background font-arabic overflow-hidden" dir="rtl">
      <aside className="w-72 hidden md:block z-10">
        <Sidebar />
      </aside>
      
      <main className="flex-1 overflow-y-auto bg-muted/20 relative">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10 -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl -z-10 translate-y-1/2 -translate-x-1/2" />

        <div className="container mx-auto p-4 md:p-8 max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
