import { useState } from "react";
import { useStudents, useCreateStudent } from "@/hooks/use-students";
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertStudentSchema, type CreateStudentRequest } from "@shared/schema";
import { Plus, Search, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Students() {
  const { data: students, isLoading } = useStudents();
  const { data: stats } = useStats();
  const { mutateAsync: createStudent, isPending } = useCreateStudent();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const form = useForm<CreateStudentRequest>({
    resolver: zodResolver(insertStudentSchema),
    defaultValues: {
      name: "",
      studentId: "",
      major: "",
    },
  });

  const onSubmit = async (data: CreateStudentRequest) => {
    try {
      await createStudent(data);
      toast({ title: "تمت الإضافة بنجاح", description: "تم تسجيل الطالب في النظام" });
      setIsOpen(false);
      form.reset();
    } catch (error: any) {
      toast({ 
        title: "خطأ", 
        description: error.message || "فشل في إضافة الطالب", 
        variant: "destructive" 
      });
    }
  };

  const filteredStudents = students?.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.studentId.includes(search)
  );

  const isLimitReached = (stats?.totalStudents || 0) >= 20;

  return (
    <div className="space-y-8">
      <PageHeader
        title="الطلاب"
        description="إدارة الطلاب المسجلين في النظام"
        action={
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button 
                disabled={isLimitReached}
                className="bg-primary hover:bg-primary/90 text-white gap-2 font-bold px-6"
              >
                <Plus className="w-4 h-4" />
                إضافة طالب جديد
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إضافة طالب جديد</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>الاسم الكامل</Label>
                  <Input {...form.register("name")} placeholder="مثال: أحمد محمد" />
                  {form.formState.errors.name && (
                    <p className="text-destructive text-sm">{form.formState.errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>الرقم الجامعي</Label>
                  <Input {...form.register("studentId")} placeholder="مثال: 20231010" className="font-en" dir="ltr" />
                  {form.formState.errors.studentId && (
                    <p className="text-destructive text-sm">{form.formState.errors.studentId.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>التخصص</Label>
                  <Input {...form.register("major")} placeholder="مثال: علوم حاسب" />
                  {form.formState.errors.major && (
                    <p className="text-destructive text-sm">{form.formState.errors.major.message}</p>
                  )}
                </div>
                <Button type="submit" className="w-full" disabled={isPending}>
                  {isPending ? "جاري الإضافة..." : "حفظ البيانات"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="flex items-center gap-4 bg-card p-4 rounded-xl border border-border/50">
        <Search className="w-5 h-5 text-muted-foreground" />
        <Input 
          placeholder="بحث بالاسم أو الرقم الجامعي..." 
          className="border-none shadow-none focus-visible:ring-0 bg-transparent"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLimitReached && (
        <div className="bg-destructive/10 text-destructive p-4 rounded-xl border border-destructive/20 text-center font-medium">
          تم الوصول للحد الأقصى لعدد الطلاب (20 طالب)
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-20 text-muted-foreground">جاري تحميل البيانات...</div>
      ) : filteredStudents?.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
          <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">لا يوجد طلاب مسجلين</h3>
          <p className="text-muted-foreground">قم بإضافة طلاب جدد للبدء</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents?.map((student) => (
            <div key={student.id} className="bg-card p-6 rounded-2xl border border-border/50 hover:shadow-lg transition-all group">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg font-bold group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  {student.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{student.name}</h3>
                  <p className="text-sm text-muted-foreground font-en">{student.studentId}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-border/50">
                <p className="text-sm text-muted-foreground">التخصص: <span className="text-foreground font-medium">{student.major}</span></p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
