import { useState } from "react";
import { useRegistrations, useUpdateRegistrationRank } from "@/hooks/use-registrations";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Trophy, Medal, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Results() {
  const { data: registrations, isLoading } = useRegistrations();
  const { mutateAsync: updateRank, isPending } = useUpdateRegistrationRank();
  const { toast } = useToast();
  const [selectedReg, setSelectedReg] = useState<number | null>(null);
  const [score, setScore] = useState("");
  const [rank, setRank] = useState("");
  const [feedback, setFeedback] = useState("");

  const handleUpdate = async () => {
    if (!selectedReg) return;
    try {
      await updateRank({
        id: selectedReg,
        score: score ? Number(score) : undefined,
        rank: rank ? Number(rank) : undefined,
        feedback,
      });
      toast({ title: "تم الحفظ", description: "تم تحديث التقييم بنجاح" });
      setSelectedReg(null);
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في حفظ التقييم", variant: "destructive" });
    }
  };

  const sortedRegistrations = registrations?.sort((a, b) => {
    // Sort by rank (asc), then by score (desc)
    if (a.rank && b.rank) return a.rank - b.rank;
    if (a.rank) return -1;
    if (b.rank) return 1;
    return (b.score || 0) - (a.score || 0);
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="النتائج والتقييم"
        description="تقييم المشاريع وإعلان المراكز"
      />

      {isLoading ? (
        <div className="text-center py-20 text-muted-foreground">جاري تحميل البيانات...</div>
      ) : sortedRegistrations?.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
          <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">لا توجد نتائج</h3>
          <p className="text-muted-foreground">لم يتم تقييم أي مشاريع بعد</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {sortedRegistrations?.map((reg) => (
            <div 
              key={reg.id} 
              className={cn(
                "bg-card p-6 rounded-2xl border shadow-sm transition-all flex flex-col md:flex-row gap-6 items-center",
                reg.rank === 1 ? "border-yellow-400/50 bg-gradient-to-l from-yellow-400/5 to-card" : 
                reg.rank === 2 ? "border-slate-300/50 bg-gradient-to-l from-slate-300/5 to-card" : 
                reg.rank === 3 ? "border-amber-600/50 bg-gradient-to-l from-amber-600/5 to-card" :
                "border-border/50"
              )}
            >
              {/* Rank Badge */}
              <div className="flex-shrink-0">
                {reg.rank ? (
                  <div className={cn(
                    "w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold font-en shadow-inner",
                    reg.rank === 1 ? "bg-yellow-400 text-yellow-900" :
                    reg.rank === 2 ? "bg-slate-300 text-slate-800" :
                    reg.rank === 3 ? "bg-amber-600 text-white" :
                    "bg-muted text-muted-foreground"
                  )}>
                    #{reg.rank}
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-full bg-muted/30 flex items-center justify-center">
                    <Star className="text-muted-foreground/30" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 text-center md:text-right">
                <h3 className="text-xl font-bold text-foreground">{reg.projectTitle}</h3>
                <p className="text-muted-foreground text-sm mt-1">
                  {reg.student ? `الطالب: ${reg.student.name}` : `الفريق: ${reg.team?.name}`}
                </p>
                <div className="mt-2 flex gap-2 justify-center md:justify-start">
                   <span className="bg-primary/5 text-primary px-2 py-1 rounded text-xs font-medium">
                      {reg.event?.name}
                    </span>
                   {reg.score && (
                     <span className="bg-green-500/10 text-green-600 px-2 py-1 rounded text-xs font-bold font-en">
                       {reg.score} PTS
                     </span>
                   )}
                </div>
              </div>

              {/* Action */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSelectedReg(reg.id);
                      setScore(String(reg.score || ''));
                      setRank(String(reg.rank || ''));
                      setFeedback(reg.feedback || '');
                    }}
                  >
                    تقييم
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>تقييم المشروع</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>الدرجة (من {reg.event?.maxPoints})</Label>
                        <Input 
                          type="number" 
                          className="font-en" 
                          value={score} 
                          onChange={(e) => setScore(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>المركز (الترتيب)</Label>
                        <Input 
                          type="number" 
                          className="font-en" 
                          value={rank} 
                          onChange={(e) => setRank(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>ملاحظات لجنة التحكيم</Label>
                      <Textarea 
                        value={feedback} 
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="أكتب ملاحظاتك هنا..." 
                      />
                    </div>
                    <Button className="w-full" onClick={handleUpdate} disabled={isPending}>
                      حفظ التقييم
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
