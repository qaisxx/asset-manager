import { useState } from "react";
import { useRegistrations, useCreateRegistration } from "@/hooks/use-registrations";
import { useStudents } from "@/hooks/use-students";
import { useTeams } from "@/hooks/use-teams";
import { useEvents } from "@/hooks/use-events";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRegistrationSchema, type CreateRegistrationRequest } from "@shared/schema";
import { Plus, ClipboardList, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Registrations() {
  const { data: registrations, isLoading } = useRegistrations();
  const { data: students } = useStudents();
  const { data: teams } = useTeams();
  const { data: events } = useEvents();
  const { mutateAsync: createRegistration, isPending } = useCreateRegistration();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<CreateRegistrationRequest>({
    resolver: zodResolver(insertRegistrationSchema),
    defaultValues: {
      projectTitle: "",
      description: "",
    },
  });

  const selectedEventId = form.watch("eventId");
  const selectedEvent = events?.find(e => e.id === selectedEventId);

  const onSubmit = async (data: CreateRegistrationRequest) => {
    try {
      await createRegistration(data);
      toast({ title: "تم التسجيل بنجاح", description: "تم تسجيل المشروع في المعرض" });
      setIsOpen(false);
      form.reset();
    } catch (error: any) {
      toast({ 
        title: "خطأ", 
        description: error.message || "فشل في تسجيل المشروع", 
        variant: "destructive" 
      });
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="التسجيل"
        description="تسجيل المشاريع في الفعاليات المتاحة"
        action={
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-white gap-2 font-bold px-6">
                <Plus className="w-4 h-4" />
                تسجيل مشروع جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-xl">
              <DialogHeader>
                <DialogTitle>تسجيل مشروع</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>الفعالية</Label>
                  <Select onValueChange={(val) => form.setValue("eventId", Number(val))}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الفعالية" />
                    </SelectTrigger>
                    <SelectContent>
                      {events?.map(event => (
                        <SelectItem key={event.id} value={String(event.id)}>
                          {event.name} ({event.type === 'individual' ? 'فردي' : 'جماعي'})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedEvent && (
                  <div className="p-4 bg-muted/20 rounded-lg border border-border/50 text-sm">
                    {selectedEvent.type === 'individual' ? (
                      <div className="space-y-2">
                        <Label>اختر الطالب</Label>
                        <Select onValueChange={(val) => {
                          form.setValue("studentId", Number(val));
                          form.setValue("teamId", undefined);
                        }}>
                          <SelectTrigger>
                            <SelectValue placeholder="قائمة الطلاب" />
                          </SelectTrigger>
                          <SelectContent>
                            {students?.map(s => (
                              <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label>اختر الفريق</Label>
                        <Select onValueChange={(val) => {
                          form.setValue("teamId", Number(val));
                          form.setValue("studentId", undefined);
                        }}>
                          <SelectTrigger>
                            <SelectValue placeholder="قائمة الفرق" />
                          </SelectTrigger>
                          <SelectContent>
                            {teams?.map(t => (
                              <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <Label>عنوان المشروع</Label>
                  <Input {...form.register("projectTitle")} placeholder="اسم المشروع..." />
                  {form.formState.errors.projectTitle && (
                    <p className="text-destructive text-sm">{form.formState.errors.projectTitle.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>وصف المشروع</Label>
                  <Textarea {...form.register("description")} placeholder="نبذة عن فكرة المشروع..." />
                </div>

                <Button type="submit" className="w-full" disabled={isPending || !selectedEvent}>
                  {isPending ? "جاري التسجيل..." : "تسجيل المشروع"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {isLoading ? (
        <div className="text-center py-20 text-muted-foreground">جاري تحميل البيانات...</div>
      ) : registrations?.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
          <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">لا توجد مشاريع مسجلة</h3>
          <p className="text-muted-foreground">ابدأ بتسجيل مشاريع الطلاب والفرق</p>
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/30 border-b border-border/50">
                <th className="px-6 py-4 text-right font-semibold text-muted-foreground">المشروع</th>
                <th className="px-6 py-4 text-right font-semibold text-muted-foreground">المشارك</th>
                <th className="px-6 py-4 text-right font-semibold text-muted-foreground">الفعالية</th>
                <th className="px-6 py-4 text-right font-semibold text-muted-foreground">تاريخ التسجيل</th>
              </tr>
            </thead>
            <tbody>
              {registrations?.map((reg) => (
                <tr key={reg.id} className="border-b border-border/50 last:border-0 hover:bg-muted/10 transition-colors">
                  <td className="px-6 py-4 font-medium text-foreground">
                    <div className="flex flex-col">
                      <span className="text-base">{reg.projectTitle}</span>
                      <span className="text-xs text-muted-foreground truncate max-w-xs">{reg.description}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {reg.student ? (
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                        {reg.student.name}
                      </div>
                    ) : reg.team ? (
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        {reg.team.name}
                      </div>
                    ) : "-"}
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-primary/5 text-primary px-2 py-1 rounded text-xs font-medium">
                      {reg.event?.name}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-en text-muted-foreground">
                    {reg.registeredAt ? new Date(reg.registeredAt).toLocaleDateString() : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
