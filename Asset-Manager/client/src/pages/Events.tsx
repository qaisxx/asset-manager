import { useState } from "react";
import { useEvents, useCreateEvent } from "@/hooks/use-events";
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
import { insertEventSchema, type CreateEventRequest } from "@shared/schema";
import { Plus, Calendar, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Events() {
  const { data: events, isLoading } = useEvents();
  const { mutateAsync: createEvent, isPending } = useCreateEvent();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<CreateEventRequest>({
    resolver: zodResolver(insertEventSchema),
    defaultValues: {
      name: "",
      type: "individual",
      category: "academic",
      description: "",
      maxPoints: 100,
    },
  });

  const onSubmit = async (data: CreateEventRequest) => {
    try {
      await createEvent(data);
      toast({ title: "تمت الإضافة بنجاح", description: "تم إنشاء الفعالية" });
      setIsOpen(false);
      form.reset();
    } catch (error: any) {
      toast({ 
        title: "خطأ", 
        description: error.message || "فشل في إنشاء الفعالية", 
        variant: "destructive" 
      });
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="الفعاليات"
        description="إدارة أقسام المعرض وفئات المشاريع"
        action={
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-white gap-2 font-bold px-6">
                <Plus className="w-4 h-4" />
                إضافة فعالية
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إضافة فعالية جديدة</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>اسم الفعالية</Label>
                  <Input {...form.register("name")} placeholder="مثال: مشاريع التخرج" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>نوع المشاركة</Label>
                    <Select onValueChange={(val) => form.setValue("type", val)} defaultValue={form.getValues("type")}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر النوع" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="individual">فردي</SelectItem>
                        <SelectItem value="team">جماعي (فرق)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>الفئة</Label>
                    <Select onValueChange={(val) => form.setValue("category", val)} defaultValue={form.getValues("category")}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الفئة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="academic">أكاديمي</SelectItem>
                        <SelectItem value="skill">مهاري</SelectItem>
                        <SelectItem value="innovation">ابتكار</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>النقاط القصوى</Label>
                  <Input 
                    type="number" 
                    {...form.register("maxPoints", { valueAsNumber: true })} 
                    className="font-en"
                  />
                </div>

                <div className="space-y-2">
                  <Label>الوصف</Label>
                  <Textarea {...form.register("description")} placeholder="وصف مختصر للفعالية..." />
                </div>

                <Button type="submit" className="w-full" disabled={isPending}>
                  {isPending ? "جاري الإضافة..." : "حفظ الفعالية"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {isLoading ? (
        <div className="text-center py-20 text-muted-foreground">جاري تحميل البيانات...</div>
      ) : events?.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
          <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">لا توجد فعاليات</h3>
          <p className="text-muted-foreground">أضف فعاليات لتصنيف المشاريع</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events?.map((event) => (
            <div key={event.id} className="bg-card p-6 rounded-2xl border border-border/50 hover:shadow-lg transition-all group relative overflow-hidden">
              <div className="absolute top-0 left-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Star className="w-24 h-24 rotate-12" />
              </div>
              
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-xl">{event.name}</h3>
                  <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium">
                    {event.maxPoints} نقطة
                  </div>
                </div>
                
                <p className="text-muted-foreground text-sm mb-6 line-clamp-2 h-10">
                  {event.description || "لا يوجد وصف"}
                </p>

                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-secondary/20 text-secondary-foreground rounded-lg text-xs font-medium">
                    {event.type === 'individual' ? 'مشاركة فردية' : 'مشاركة جماعية'}
                  </span>
                  <span className="px-3 py-1 bg-muted text-muted-foreground rounded-lg text-xs font-medium">
                    {event.category}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
