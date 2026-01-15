import { useEffect, useState } from 'react';
import { 
  Users, 
  BarChart3, 
  Calendar, 
  GraduationCap,
  ArrowRight,
  TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface Child {
  id: string;
  first_name: string;
  last_name: string;
  avatar_url?: string;
}

interface Grade {
  id: string;
  grade: number;
  created_at: string;
  subjects: { name: string; icon: string } | null;
}

const ParentDashboard = () => {
  const { profile } = useAuth();
  const [children, setChildren] = useState<Child[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!profile) return;
      
      try {
        // Fetch parent's children
        const { data: parentChildren } = await supabase
          .from('parent_children')
          .select(`
            profiles!parent_children_child_id_fkey (id, first_name, last_name, avatar_url)
          `)
          .eq('parent_id', profile.id);

        if (parentChildren) {
          const childData = parentChildren.map(pc => pc.profiles).filter(Boolean) as Child[];
          setChildren(childData);

          // Fetch recent grades for children
          if (childData.length > 0) {
            const childIds = childData.map(c => c.id);
            const { data: gradesData } = await supabase
              .from('grades')
              .select(`
                id, grade, created_at,
                subjects (name, icon)
              `)
              .in('student_id', childIds)
              .order('created_at', { ascending: false })
              .limit(10);

            if (gradesData) {
              setGrades(gradesData as unknown as Grade[]);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching parent data:', error);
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
    { label: "Детей", value: children.length.toString(), icon: Users, color: "text-primary" },
    { label: "Средний балл", value: averageGrade, icon: TrendingUp, color: "text-success" },
    { label: "Оценок за неделю", value: grades.length.toString(), icon: BarChart3, color: "text-info" },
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
        <div className="grid sm:grid-cols-3 gap-4">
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

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Children */}
          <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
            <div className="p-5 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <h2 className="font-semibold text-foreground">Мои дети</h2>
              </div>
            </div>

            {children.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">Дети не привязаны</p>
                <p className="text-sm text-muted-foreground mt-1">Обратитесь к администратору</p>
              </div>
            ) : (
              <div className="p-4 space-y-3">
                {children.map((child) => (
                  <div 
                    key={child.id}
                    className="flex items-center justify-between p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                        {child.avatar_url ? (
                          <img src={child.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          <span className="text-lg font-medium text-primary">
                            {child.first_name[0]}{child.last_name[0]}
                          </span>
                        )}
                      </div>
                      <div>
                        <span className="font-semibold block">{child.first_name} {child.last_name}</span>
                        <span className="text-sm text-muted-foreground">Ученик</span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Подробнее
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Grades */}
          <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
            <div className="p-5 border-b border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-success" />
                </div>
                <h2 className="font-semibold text-foreground">Последние оценки</h2>
              </div>
              <Button variant="ghost" size="sm">
                Все
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            {grades.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-muted-foreground">Оценок пока нет</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {grades.map((grade) => (
                  <div key={grade.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{grade.subjects?.icon || '📚'}</span>
                      <div>
                        <span className="font-medium block">{grade.subjects?.name || 'Предмет'}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(grade.created_at).toLocaleDateString('ru-RU')}
                        </span>
                      </div>
                    </div>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
                      grade.grade >= 4 ? 'bg-success/10 text-success' : 
                      grade.grade === 3 ? 'bg-warning/10 text-warning' : 
                      'bg-destructive/10 text-destructive'
                    }`}>
                      {grade.grade}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Button variant="outline" size="lg" className="h-auto py-6 justify-start gap-4">
            <Calendar className="w-8 h-8 text-primary" />
            <div className="text-left">
              <span className="font-semibold block">Расписание</span>
              <span className="text-sm text-muted-foreground">Посмотреть уроки на неделю</span>
            </div>
          </Button>
          <Button variant="outline" size="lg" className="h-auto py-6 justify-start gap-4">
            <BarChart3 className="w-8 h-8 text-success" />
            <div className="text-left">
              <span className="font-semibold block">Успеваемость</span>
              <span className="text-sm text-muted-foreground">Полная статистика оценок</span>
            </div>
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ParentDashboard;
