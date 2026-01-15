import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  BookOpen, 
  FileText, 
  CheckCircle, 
  Clock, 
  Play,
  ArrowRight,
  TrendingUp,
  Users,
  GraduationCap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface Lesson {
  id: string;
  title: string;
  scheduled_at: string;
  status: string;
  subjects: { name: string; icon: string } | null;
  profiles: { first_name: string; last_name: string } | null;
}

interface Homework {
  id: string;
  title: string;
  due_date: string;
  subjects: { name: string; icon: string; color: string } | null;
}

interface Grade {
  id: string;
  grade: number;
  created_at: string;
}

const StudentDashboard = () => {
  const { profile, roles } = useAuth();
  const navigate = useNavigate();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [homework, setHomework] = useState<Homework[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!profile) return;
      
      try {
        // Fetch today's lessons
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const { data: lessonsData } = await supabase
          .from('lessons')
          .select(`
            id, title, scheduled_at, status,
            subjects (name, icon),
            profiles!lessons_teacher_id_fkey (first_name, last_name)
          `)
          .gte('scheduled_at', today.toISOString())
          .lt('scheduled_at', tomorrow.toISOString())
          .order('scheduled_at');

        if (lessonsData) {
          setLessons(lessonsData as unknown as Lesson[]);
        }

        // Fetch pending homework
        const { data: homeworkData } = await supabase
          .from('homework')
          .select(`
            id, title, due_date,
            subjects (name, icon, color)
          `)
          .gte('due_date', new Date().toISOString())
          .order('due_date')
          .limit(5);

        if (homeworkData) {
          setHomework(homeworkData as unknown as Homework[]);
        }

        // Fetch recent grades
        const { data: gradesData } = await supabase
          .from('grades')
          .select('id, grade, created_at')
          .eq('student_id', profile.id)
          .order('created_at', { ascending: false })
          .limit(20);

        if (gradesData) {
          setGrades(gradesData);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profile]);

  const averageGrade = grades.length > 0 
    ? (grades.reduce((sum, g) => sum + g.grade, 0) / grades.length).toFixed(1)
    : '—';

  const stats = [
    { label: "Средний балл", value: averageGrade, icon: TrendingUp, change: grades.length > 0 ? `${grades.length} оценок` : 'нет данных', color: "text-success" },
    { label: "Домашних заданий", value: homework.length.toString(), icon: FileText, change: "активных", color: "text-primary" },
    { label: "Уроков сегодня", value: lessons.length.toString(), icon: BookOpen, change: "по расписанию", color: "text-info" },
    { label: "Сообщений", value: "0", icon: Users, change: "непрочитанных", color: "text-warning" },
  ];

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return 'Сегодня';
    if (date.toDateString() === tomorrow.toDateString()) return 'Завтра';
    
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <span className="px-2 py-1 rounded-full bg-success/10 text-success text-xs font-medium">Завершён</span>;
      case "live":
        return <span className="px-2 py-1 rounded-full bg-accent/10 text-accent text-xs font-medium animate-pulse">🔴 Сейчас</span>;
      default:
        return <span className="px-2 py-1 rounded-full bg-muted text-muted-foreground text-xs font-medium">Скоро</span>;
    }
  };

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
        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card rounded-2xl p-5 border border-border/50 hover:shadow-soft transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${stat.color} bg-current/10 flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
              <div className="text-2xl font-bold text-foreground mb-1">{stat.value}</div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{stat.label}</span>
                <span className={`text-xs font-medium ${stat.color}`}>{stat.change}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Today's Schedule */}
          <div className="lg:col-span-2 bg-card rounded-2xl border border-border/50 overflow-hidden">
            <div className="p-5 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Расписание на сегодня</h2>
                  <p className="text-sm text-muted-foreground">
                    {new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/schedule')}>
                Все уроки
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            {lessons.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-medium text-foreground mb-1">Нет уроков на сегодня</h3>
                <p className="text-sm text-muted-foreground">Отдыхайте или повторяйте материал!</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {lessons.map((lesson) => (
                  <div 
                    key={lesson.id} 
                    className={`p-5 flex items-center justify-between hover:bg-muted/30 transition-colors ${lesson.status === 'live' ? 'bg-accent/5' : ''}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-center min-w-[50px]">
                        <div className="text-lg font-semibold text-foreground">
                          {formatTime(lesson.scheduled_at)}
                        </div>
                      </div>
                      <div className="w-1 h-12 rounded-full bg-primary/30" />
                      <div>
                        <div className="font-medium text-foreground flex items-center gap-2">
                          <span>{lesson.subjects?.icon}</span>
                          {lesson.subjects?.name || lesson.title}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {lesson.profiles ? `${lesson.profiles.first_name} ${lesson.profiles.last_name}` : 'Преподаватель не назначен'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getStatusBadge(lesson.status)}
                      {lesson.status === "live" && (
                        <Button variant="accent" size="sm">
                          <Play className="w-4 h-4 mr-1" />
                          Войти
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Homework */}
          <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
            <div className="p-5 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Домашние задания</h2>
                  <p className="text-sm text-muted-foreground">{homework.length} активных</p>
                </div>
              </div>
            </div>

            {homework.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-success/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-success" />
                </div>
                <h3 className="font-medium text-foreground mb-1">Всё выполнено!</h3>
                <p className="text-sm text-muted-foreground">Нет активных заданий</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {homework.map((item) => (
                  <div key={item.id} className="p-5 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <span className={`px-2 py-1 rounded-lg ${item.subjects?.color || 'bg-primary/10 text-primary'} text-xs font-medium`}>
                        {item.subjects?.icon} {item.subjects?.name || 'Предмет'}
                      </span>
                      <Clock className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="font-medium text-foreground text-sm mb-1 line-clamp-2">{item.title}</div>
                    <div className="text-xs text-muted-foreground">Сдать: {formatDate(item.due_date)}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="p-4 border-t border-border/50">
              <Button variant="outline" className="w-full" size="sm" onClick={() => navigate('/dashboard/homework')}>
                Все задания
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-3 gap-4">
          <button 
            onClick={() => {
              if (lessons.length > 0) {
                toast.info("Переход к уроку...");
                navigate('/dashboard/lessons');
              } else {
                toast.info("Нет активных уроков");
              }
            }}
            className="group bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-6 border border-primary/20 hover:border-primary/40 hover:shadow-lg transition-all text-left"
          >
            <div className="w-12 h-12 rounded-xl hero-gradient flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Play className="w-6 h-6 text-primary-foreground" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">Продолжить урок</h3>
            <p className="text-sm text-muted-foreground">Последний урок</p>
          </button>

          <button 
            onClick={() => navigate('/dashboard/homework')}
            className="group bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-6 border border-accent/20 hover:border-accent/40 hover:shadow-lg transition-all text-left"
          >
            <div className="w-12 h-12 rounded-xl accent-gradient flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <FileText className="w-6 h-6 text-accent-foreground" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">Сдать ДЗ</h3>
            <p className="text-sm text-muted-foreground">{homework.length} заданий ждут сдачи</p>
          </button>

          <button 
            onClick={() => {
              toast.info("Записи уроков скоро будут доступны!");
              navigate('/dashboard/lessons');
            }}
            className="group bg-gradient-to-br from-success/10 to-success/5 rounded-2xl p-6 border border-success/20 hover:border-success/40 hover:shadow-lg transition-all text-left"
          >
            <div className="w-12 h-12 rounded-xl bg-success flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <BookOpen className="w-6 h-6 text-success-foreground" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">Записи уроков</h3>
            <p className="text-sm text-muted-foreground">Библиотека видео</p>
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
