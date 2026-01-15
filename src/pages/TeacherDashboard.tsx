import { useEffect, useState } from 'react';
import { 
  Calendar, 
  BookOpen, 
  Users, 
  FileText,
  BarChart3,
  Plus,
  ArrowRight,
  GraduationCap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface Subject {
  id: string;
  name: string;
  icon: string;
}

interface Class {
  id: string;
  name: string;
  grade_level: number;
}

const TeacherDashboard = () => {
  const { profile } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [lessonsCount, setLessonsCount] = useState(0);
  const [homeworkCount, setHomeworkCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!profile) return;
      
      try {
        // Fetch teacher's subjects
        const { data: teacherSubjects } = await supabase
          .from('teacher_subjects')
          .select(`
            subjects (id, name, icon)
          `)
          .eq('teacher_id', profile.id);

        if (teacherSubjects) {
          setSubjects(teacherSubjects.map(ts => ts.subjects).filter(Boolean) as Subject[]);
        }

        // Fetch all classes
        const { data: classesData } = await supabase
          .from('classes')
          .select('id, name, grade_level')
          .order('grade_level');

        if (classesData) {
          setClasses(classesData);
        }

        // Count lessons
        const { count: lessons } = await supabase
          .from('lessons')
          .select('*', { count: 'exact', head: true })
          .eq('teacher_id', profile.id);

        setLessonsCount(lessons || 0);

        // Count homework
        const { count: hw } = await supabase
          .from('homework')
          .select('*', { count: 'exact', head: true })
          .eq('teacher_id', profile.id);

        setHomeworkCount(hw || 0);
      } catch (error) {
        console.error('Error fetching teacher data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profile]);

  const stats = [
    { label: "Мои предметы", value: subjects.length.toString(), icon: BookOpen, color: "text-primary" },
    { label: "Классы", value: classes.length.toString(), icon: Users, color: "text-info" },
    { label: "Уроков создано", value: lessonsCount.toString(), icon: Calendar, color: "text-success" },
    { label: "Домашних заданий", value: homeworkCount.toString(), icon: FileText, color: "text-warning" },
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
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button variant="hero" size="lg" className="h-auto py-6 flex-col gap-2">
            <Plus className="w-6 h-6" />
            <span>Создать урок</span>
          </Button>
          <Button variant="outline" size="lg" className="h-auto py-6 flex-col gap-2">
            <FileText className="w-6 h-6" />
            <span>Добавить ДЗ</span>
          </Button>
          <Button variant="outline" size="lg" className="h-auto py-6 flex-col gap-2">
            <BarChart3 className="w-6 h-6" />
            <span>Выставить оценки</span>
          </Button>
          <Button variant="outline" size="lg" className="h-auto py-6 flex-col gap-2">
            <Calendar className="w-6 h-6" />
            <span>Расписание</span>
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* My Subjects */}
          <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
            <div className="p-5 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <h2 className="font-semibold text-foreground">Мои предметы</h2>
              </div>
            </div>

            {subjects.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-muted-foreground">Предметы не назначены</p>
                <p className="text-sm text-muted-foreground mt-1">Обратитесь к администратору</p>
              </div>
            ) : (
              <div className="p-4 grid grid-cols-2 gap-3">
                {subjects.map((subject) => (
                  <div 
                    key={subject.id}
                    className="p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors cursor-pointer"
                  >
                    <span className="text-2xl block mb-2">{subject.icon}</span>
                    <span className="font-medium text-sm">{subject.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Classes */}
          <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
            <div className="p-5 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-info" />
                </div>
                <h2 className="font-semibold text-foreground">Классы</h2>
              </div>
              <Button variant="ghost" size="sm">
                Все
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
              {classes.map((cls) => (
                <div 
                  key={cls.id}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-muted transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center font-bold text-primary">
                      {cls.grade_level}
                    </div>
                    <span className="font-medium">{cls.name}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default TeacherDashboard;
