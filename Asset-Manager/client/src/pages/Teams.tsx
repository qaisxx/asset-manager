import { useState } from "react";
import { useTeams, useCreateTeam } from "@/hooks/use-teams";
import { useStats } from "@/hooks/use-dashboard";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertTeamSchema, insertTeamMemberSchema } from "@shared/schema";
import { Plus, UsersRound, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Schema for team form with members
const createTeamFormSchema = insertTeamSchema.extend({
  members: z.array(insertTeamMemberSchema).min(1, "يجب إضافة عضو واحد على الأقل").max(5, "الحد الأقصى 5 أعضاء")
});

type TeamFormValues = z.infer<typeof createTeamFormSchema>;

export default function Teams() {
  const { data: teams, isLoading } = useTeams();
  const { data: stats } = useStats();
  const { mutateAsync: createTeam, isPending } = useCreateTeam();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<TeamFormValues>({
    resolver: zodResolver(createTeamFormSchema),
    defaultValues: {
      name: "",
      members: [{ name: "", studentId: "" }] // Start with one member
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "members",
  });

  const onSubmit = async (data: TeamFormValues) => {
    try {
      await createTeam(data);
      toast({ title: "تمت الإضافة بنجاح", description: "تم إنشاء الفريق وإضافة الأعضاء" });
      setIsOpen(false);
      form.reset();
    } catch (error: any) {
      toast({ 
        title: "خطأ", 
        description: error.message || "فشل في إنشاء الفريق", 
        variant: "destructive" 
      });
    }
  };

  const isLimitReached = (stats?.totalTeams || 0) >= 4;

  return (
    <div className="space-y-8">
      <PageHeader
        title="الفرق"
        description="إدارة الفرق المشاركة وأعضائها"
        action={
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button 
                disabled={isLimitReached}
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground gap-2 font-bold px-6"
              >
                <Plus className="w-4 h-4" />
                إنشاء فريق جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>إنشاء فريق جديد</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
                <div className="space-y-2">
                  <Label>اسم الفريق</Label>
                  <Input {...form.register("name")} placeholder="مثال: فريق الابتكار" />
                  {form.formState.errors.name && (
                    <p className="text-destructive text-sm">{form.formState.errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>أعضاء الفريق ({fields.length}/5)</Label>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={() => append({ name: "", studentId: "" })}
                      disabled={fields.length >= 5}
                    >
                      <Plus className="w-4 h-4 ml-2" /> إضافة عضو
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {fields.map((field, index) => (
                      <div key={field.id} className="flex gap-4 items-start p-4 bg-muted/20 rounded-xl border border-border/50">
                        <div className="flex-1 space-y-2">
                          <Input 
                            {...form.register(`members.${index}.name` as const)} 
                            placeholder="اسم الطالب" 
                          />
                          {form.formState.errors.members?.[index]?.name && (
                             <p className="text-destructive text-xs">مطلوب</p>
                          )}
                        </div>
                        <div className="flex-1 space-y-2">
                          <Input 
                            {...form.register(`members.${index}.studentId` as const)} 
                            placeholder="الرقم الجامعي" 
                            className="font-en text-right"
                            dir="ltr"
                          />
                           {form.formState.errors.members?.[index]?.studentId && (
                             <p className="text-destructive text-xs">مطلوب</p>
                          )}
                        </div>
                        {fields.length > 1 && (
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="icon"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => remove(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                  {form.formState.errors.members && (
                    <p className="text-destructive text-sm">{form.formState.errors.members.message}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isPending}>
                  {isPending ? "جاري الإنشاء..." : "حفظ الفريق"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {isLimitReached && (
        <div className="bg-destructive/10 text-destructive p-4 rounded-xl border border-destructive/20 text-center font-medium">
          تم الوصول للحد الأقصى لعدد الفرق (4 فرق)
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-20 text-muted-foreground">جاري تحميل البيانات...</div>
      ) : teams?.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
          <UsersRound className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">لا يوجد فرق مسجلة</h3>
          <p className="text-muted-foreground">أنشئ فرقاً لإضافتها للمنافسة</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {teams?.map((team) => (
            <div key={team.id} className="bg-card p-6 rounded-2xl border border-border/50 hover:shadow-lg transition-all">
              <div className="flex items-center justify-between mb-4 border-b border-border/50 pb-4">
                <h3 className="font-bold text-xl text-primary">{team.name}</h3>
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                  {team.members.length} أعضاء
                </span>
              </div>
              <div className="space-y-2">
                {team.members.map((member) => (
                  <div key={member.id} className="flex justify-between items-center text-sm p-2 bg-muted/30 rounded-lg">
                    <span>{member.name}</span>
                    <span className="font-en text-muted-foreground">{member.studentId}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
