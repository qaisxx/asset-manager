import { PageHeader } from "@/components/PageHeader";
import { StatsCard } from "@/components/StatsCard";
import { useStats } from "@/hooks/use-dashboard";
import { Users, UsersRound, Calendar, ClipboardList } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: stats, isLoading } = useStats();

  const chartData = [
    { name: 'الطلاب', count: stats?.totalStudents || 0 },
    { name: 'الفرق', count: stats?.totalTeams || 0 },
    { name: 'الفعاليات', count: stats?.totalEvents || 0 },
    { name: 'المشاريع', count: stats?.totalRegistrations || 0 },
  ];

  if (isLoading) return <div className="p-8">جاري التحميل...</div>;

  return (
    <div className="space-y-8">
      <PageHeader 
        title="لوحة التحكم" 
        description="نظرة عامة على إحصائيات المعرض والمشاركين"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="الطلاب المسجلين"
          value={stats?.totalStudents || 0}
          limit={20}
          icon={Users}
          color="primary"
          subValue={stats?.totalStudents === 20 ? "تم الوصول للحد الأقصى" : "متاح للتسجيل"}
        />
        <StatsCard
          title="الفرق المشاركة"
          value={stats?.totalTeams || 0}
          limit={4}
          icon={UsersRound}
          color="secondary"
          subValue={stats?.totalTeams === 4 ? "تم الوصول للحد الأقصى" : "متاح للتسجيل"}
        />
        <StatsCard
          title="الفعاليات النشطة"
          value={stats?.totalEvents || 0}
          icon={Calendar}
          color="accent"
        />
        <StatsCard
          title="إجمالي المشاريع"
          value={stats?.totalRegistrations || 0}
          icon={ClipboardList}
          color="primary"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card p-6 rounded-2xl border border-border/50 shadow-sm"
        >
          <h3 className="text-lg font-semibold mb-6">نظرة بيانية</h3>
          <div className="h-[300px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '8px' 
                  }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card p-6 rounded-2xl border border-border/50 shadow-sm"
        >
          <h3 className="text-lg font-semibold mb-4">تعليمات سريعة</h3>
          <ul className="space-y-4 text-sm text-muted-foreground">
            <li className="flex gap-3 items-start">
              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 font-en">1</div>
              <p>يجب تسجيل الطلاب أولاً في النظام قبل إضافتهم للفرق.</p>
            </li>
            <li className="flex gap-3 items-start">
              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 font-en">2</div>
              <p>كل فريق يجب أن يتكون من 5 أعضاء كحد أقصى.</p>
            </li>
            <li className="flex gap-3 items-start">
              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 font-en">3</div>
              <p>الحد الأقصى للفرق هو 4، وللطلاب الفرديين 20.</p>
            </li>
            <li className="flex gap-3 items-start">
              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 font-en">4</div>
              <p>يمكن تقييم المشاريع من صفحة "النتائج" بعد التسجيل.</p>
            </li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
