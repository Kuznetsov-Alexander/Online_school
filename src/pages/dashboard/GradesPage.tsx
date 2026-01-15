import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface Grade {
  id: string;
  grade: number;
  comment: string | null;
  created_at: string;
  subjects: { id: string; name: string; icon: string } | null;
  lessons: { title: string } | null;
  homework: { title: string } | null;
}

interface SubjectStats {
  id: string;
  name: string;
  icon: string;
  grades: number[];
  average: number;
  trend: 'up' | 'down' | 'stable';
}

const GradesPage = () => {
  const { profile, roles } = useAuth();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjectStats, setSubjectStats] = useState<SubjectStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);

  const isStudent = roles.includes('student');

  useEffect(() => {
    const fetchGrades = async () => {
      if (!profile) return;
      setLoading(true);
      
      try {
        const query = supabase
          .from('grades')
          .select(`
            id, grade, comment, created_at,
            subjects (id, name, icon),
            lessons (title),
            homework (title)
          `)
          .order('created_at', { ascending: false });

        // For students, only show their own grades
        if (isStudent) {
          query.eq('student_id', profile.id);
        }

        const { data } = await query;

        if (data) {
          const gradesData = data as unknown as Grade[];
          setGrades(gradesData);

          // Calculate subject stats
          const statsMap = new Map<string, { grades: number[]; name: string; icon: string }>();
          
          gradesData.forEach(g => {
            if (g.subjects) {
              const existing = statsMap.get(g.subjects.id) || { grades: [], name: g.subjects.name, icon: g.subjects.icon };
              existing.grades.push(g.grade);
              statsMap.set(g.subjects.id, existing);
            }
          });

          const stats: SubjectStats[] = Array.from(statsMap.entries()).map(([id, data]) => {
            const average = data.grades.reduce((a, b) => a + b, 0) / data.grades.length;
            const recentGrades = data.grades.slice(0, 3);
            const olderGrades = data.grades.slice(3, 6);
            
            let trend: 'up' | 'down' | 'stable' = 'stable';
            if (recentGrades.length > 0 && olderGrades.length > 0) {
              const recentAvg = recentGrades.reduce((a, b) => a + b, 0) / recentGrades.length;
              const olderAvg = olderGrades.reduce((a, b) => a + b, 0) / olderGrades.length;
              if (recentAvg > olderAvg + 0.3) trend = 'up';
              else if (recentAvg < olderAvg - 0.3) trend = 'down';
            }

            return { id, ...data, average, trend };
          });

          setSubjectStats(stats.sort((a, b) => b.average - a.average));
        }
      } catch (error) {
        console.error('Error fetching grades:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGrades();
  }, [profile, isStudent]);

  const overallAverage = grades.length > 0 
    ? (grades.reduce((sum, g) => sum + g.grade, 0) / grades.length).toFixed(1)
    : '—';

  const getGradeColor = (grade: number) => {
    if (grade >= 4.5) return 'bg-success/10 text-success';
    if (grade >= 3.5) return 'bg-warning/10 text-warning';
    return 'bg-destructive/10 text-destructive';
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-success" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-destructive" />;
      default: return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const filteredGrades = selectedSubject 
    ? grades.filter(g => g.subjects?.id === selectedSubject)
    : grades;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {isStudent ? 'Мои оценки' : 'Журнал оценок'}
            </h1>
            <p className="text-muted-foreground">{grades.length} оценок</p>
          </div>
        </div>

        {/* Overall Stats */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-card rounded-2xl p-5 border border-border/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
              <span className="text-sm text-muted-foreground">Средний балл</span>
            </div>
            <div className="text-3xl font-bold text-foreground">{overallAverage}</div>
          </div>
          <div className="bg-card rounded-2xl p-5 border border-border/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
              <span className="text-sm text-muted-foreground">Отличные оценки</span>
            </div>
            <div className="text-3xl font-bold text-foreground">
              {grades.filter(g => g.grade === 5).length}
            </div>
          </div>
          <div className="bg-card rounded-2xl p-5 border border-border/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-info" />
              </div>
              <span className="text-sm text-muted-foreground">Предметов</span>
            </div>
            <div className="text-3xl font-bold text-foreground">{subjectStats.length}</div>
          </div>
        </div>

        {/* Subject Stats */}
        {subjectStats.length > 0 && (
          <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
            <div className="p-5 border-b border-border/50">
              <h2 className="font-semibold text-foreground">Успеваемость по предметам</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
              {subjectStats.map((stat) => (
                <button
                  key={stat.id}
                  onClick={() => setSelectedSubject(selectedSubject === stat.id ? null : stat.id)}
                  className={`p-4 rounded-xl text-left transition-all ${
                    selectedSubject === stat.id 
                      ? 'bg-primary/10 border-primary/30 border' 
                      : 'bg-muted/50 hover:bg-muted border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xl">{stat.icon}</span>
                    {getTrendIcon(stat.trend)}
                  </div>
                  <h3 className="font-medium text-foreground mb-1">{stat.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className={`text-lg font-bold px-2 py-0.5 rounded ${getGradeColor(stat.average)}`}>
                      {stat.average.toFixed(1)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({stat.grades.length} оценок)
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Recent Grades */}
        <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
          <div className="p-5 border-b border-border/50 flex items-center justify-between">
            <h2 className="font-semibold text-foreground">
              {selectedSubject ? 'Оценки по предмету' : 'Все оценки'}
            </h2>
            {selectedSubject && (
              <Button variant="ghost" size="sm" onClick={() => setSelectedSubject(null)}>
                Показать все
              </Button>
            )}
          </div>
          
          {loading ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filteredGrades.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">Оценок пока нет</p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {filteredGrades.slice(0, 20).map((grade) => (
                <div key={grade.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{grade.subjects?.icon || '📚'}</span>
                    <div>
                      <div className="font-medium text-foreground">
                        {grade.subjects?.name || 'Предмет'}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {grade.lessons?.title || grade.homework?.title || 'Урок'}
                        {grade.comment && ` • ${grade.comment}`}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(grade.created_at).toLocaleDateString('ru-RU', { 
                          day: 'numeric', 
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
                    </div>
                  </div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl ${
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
    </DashboardLayout>
  );
};

export default GradesPage;
