import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";

export default function Login() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Redirect to="/" />;
  }

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row overflow-hidden" dir="rtl">
      {/* Right Side - Hero */}
      <div className="flex-1 bg-primary relative overflow-hidden flex items-center justify-center p-8 md:p-16">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-blue-900" />
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&auto=format&fit=crop')] bg-cover bg-center mix-blend-overlay" />
        
        <div className="relative z-10 text-primary-foreground max-w-lg text-center md:text-right">
          <div className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm mb-8 mx-auto md:mx-0">
             <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
            منصة إدارة <br />
            <span className="text-secondary">المشاريع الطلابية</span>
          </h1>
          <p className="text-lg text-blue-100 leading-relaxed opacity-90">
            نظام متكامل لإدارة المعارض الطلابية، تسجيل الفرق، وتقييم المشاريع بكفاءة عالية وواجهة عصرية.
          </p>
        </div>
      </div>

      {/* Left Side - Login Action */}
      <div className="w-full md:w-[480px] bg-background flex items-center justify-center p-8 relative z-20 shadow-2xl">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground">تسجيل الدخول</h2>
            <p className="text-muted-foreground mt-2">قم بتسجيل الدخول للوصول للوحة التحكم</p>
          </div>

          <div className="space-y-4">
            <Button 
              size="lg" 
              className="w-full h-14 text-base bg-primary hover:bg-primary/90 gap-3"
              onClick={handleLogin}
            >
              تسجيل الدخول باستخدام Replit
              <ArrowLeft className="w-4 h-4 rtl-flip" />
            </Button>
            
            <p className="text-xs text-center text-muted-foreground pt-4">
              نظام محمي وآمن. جميع الحقوق محفوظة © 2024
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
