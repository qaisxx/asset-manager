import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  UsersRound, 
  Calendar, 
  ClipboardList, 
  Trophy,
  LogOut,
  GraduationCap
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const navigation = [
  { name: 'لوحة التحكم', href: '/', icon: LayoutDashboard },
  { name: 'الطلاب', href: '/students', icon: Users },
  { name: 'الفرق', href: '/teams', icon: UsersRound },
  { name: 'الفعاليات', href: '/events', icon: Calendar },
  { name: 'التسجيل', href: '/registrations', icon: ClipboardList },
  { name: 'النتائج', href: '/results', icon: Trophy },
];

export function Sidebar() {
  const [location] = useLocation();
  const { logout } = useAuth();

  return (
    <div className="flex flex-col h-full bg-card border-l border-border/50 shadow-xl">
      <div className="p-6 border-b border-border/50 flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg">
          <GraduationCap className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-primary">منصة المشاريع</h1>
          <p className="text-xs text-muted-foreground">نظام إدارة المعرض</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 cursor-pointer",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" 
                    : "text-muted-foreground hover:bg-secondary/20 hover:text-secondary-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                {item.name}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border/50">
        <button
          onClick={() => logout()}
          className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-xl transition-all"
        >
          <LogOut className="w-5 h-5" />
          تسجيل الخروج
        </button>
      </div>
    </div>
  );
}
