import { useEffect, useState } from 'react';
import { 
  Users, 
  MessageCircle, 
  BarChart3, 
  Bell,
  GraduationCap,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface Student {
  id: string;
  first_name: string;
  last_name: string;
  avatar_url?: string;
}

interface Class {
  id: string;
  name: string;
  grade_level: number;
}

const CuratorDashboard = () => {
  const { profile } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!profile) return;
      
      try {
        // Fetch curator's classes
        const { data: curatorClasses } = await supabase
          .from('curator_classes')
          .select(`
            classes (id, name, grade_level)
          `)
          .eq('curator_id', profile.id);

        if (curatorClasses) {
          const classData = curatorClasses.map(cc => cc.classes).filter(Boolean) as Class[];
          setClasses(classData);

          // Fetch students in those classes
          if (classData.length > 0) {
            const classIds = classData.map(c => c.id);
            const { data: studentClasses } = await supabase
              .from('student_classes')
              .select(`
                profiles (id, first_name, last_name, avatar_url)
              `)
              .in('class_id', classIds);

            if (studentClasses) {
              const uniqueStudents = studentClasses
                .map(sc => sc.profiles)
                .filter(Boolean) as Student[];
              setStudents(uniqueStudents);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching curator data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profile]);

  const stats = [
    { label: "Мои классы", value: classes.length.toString(), icon: GraduationCap, color: "text-primary" },
    { label: "Учеников", value: students.length.toString(), icon: Users, color: "text-info" },
    { label: "Сообщений", value: "0", icon: MessageCircle, color: "text-success" },
    { label: "Уведомлений", value: "0", icon: Bell, color: "text-warning" },
  ];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl hero-gradient flex items-center justify-center mx-auto mb-4 animate-pulse">
              <GraduationCap className="w-8 h-8 text-primary-foreground" />
            </div>
            <p className="text-muted-foreground">Загрузка данных...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card rounded-2xl p-5 border border-border/50 hover:shadow-soft transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${stat.color} bg-current/10 flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
              <div className="text-2xl font-bold text-foreground mb-1">{stat.value}</div>
              <span className="text-sm text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-3 gap-4">
          <Button variant="hero" size="lg" className="h-auto py-6 flex-col gap-2">
            <MessageCircle className="w-6 h-6" />
            <span>Написать ученику</span>
          </Button>
          <Button variant="outline" size="lg" className="h-auto py-6 flex-col gap-2">
            <BarChart3 className="w-6 h-6" />
            <span>Отчёт по успеваемости</span>
          </Button>
          <Button variant="outline" size="lg" className="h-auto py-6 flex-col gap-2">
            <Bell className="w-6 h-6" />
            <span>Отправить напоминание</span>
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* My Classes */}
          <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
            <div className="p-5 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-primary" />
                </div>
                <h2 className="font-semibold text-foreground">Мои классы</h2>
              </div>
            </div>

            {classes.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-muted-foreground">Классы не назначены</p>
              </div>
            ) : (
              <div className="p-4 space-y-2">
                {classes.map((cls) => (
                  <div 
                    key={cls.id}
                    className="flex items-center justify-between p-4 rounded-xl hover:bg-muted transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center font-bold text-primary text-lg">
                        {cls.grade_level}
                      </div>
                      <div>
                        <span className="font-medium block">{cls.name}</span>
                        <span className="text-sm text-muted-foreground">{cls.grade_level} класс</span>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Students */}
          <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
            <div className="p-5 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-info" />
                </div>
                <h2 className="font-semibold text-foreground">Мои ученики</h2>
              </div>
              <Button variant="ghost" size="sm">
                Все
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            {students.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-muted-foreground">Ученики не найдены</p>
              </div>
            ) : (
              <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
                {students.map((student) => (
                  <div 
                    key={student.id}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-muted transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        {student.avatar_url ? (
                          <img src={student.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          <span className="text-sm font-medium text-primary">
                            {student.first_name[0]}{student.last_name[0]}
                          </span>
                        )}
                      </div>
                      <span className="font-medium">{student.first_name} {student.last_name}</span>
                    </div>
                    <Button variant="ghost" size="sm">
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CuratorDashboard;
