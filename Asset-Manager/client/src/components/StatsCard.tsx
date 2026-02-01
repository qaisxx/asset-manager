import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  color?: "primary" | "secondary" | "accent";
  limit?: number;
}

export function StatsCard({ 
  title, 
  value, 
  subValue, 
  icon: Icon, 
  color = "primary",
  limit 
}: StatsCardProps) {
  const isAtLimit = limit && typeof value === 'number' && value >= limit;

  return (
    <div className="bg-card rounded-2xl p-6 border border-border/50 shadow-sm hover:shadow-md transition-all duration-300 group relative overflow-hidden">
      {/* Background glow */}
      <div className={cn(
        "absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 blur-2xl transition-all group-hover:opacity-20",
        color === "primary" ? "bg-primary" : 
        color === "secondary" ? "bg-secondary" : "bg-emerald-500"
      )} />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className={cn("text-3xl font-bold font-en", isAtLimit ? "text-destructive" : "text-foreground")}>
              {value}
            </h3>
            {limit && (
              <span className="text-sm text-muted-foreground font-en">
                / {limit}
              </span>
            )}
          </div>
          {subValue && (
            <p className="mt-2 text-xs text-muted-foreground">{subValue}</p>
          )}
        </div>
        <div className={cn(
          "p-3 rounded-xl",
          color === "primary" ? "bg-primary/10 text-primary" : 
          color === "secondary" ? "bg-secondary/10 text-secondary-foreground" : "bg-emerald-500/10 text-emerald-600"
        )}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      
      {limit && typeof value === 'number' && (
        <div className="mt-4 h-1.5 w-full bg-muted rounded-full overflow-hidden">
          <div 
            className={cn(
              "h-full rounded-full transition-all duration-500",
              isAtLimit ? "bg-destructive" : 
              color === "primary" ? "bg-primary" : "bg-secondary"
            )}
            style={{ width: `${Math.min((value / limit) * 100, 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}
