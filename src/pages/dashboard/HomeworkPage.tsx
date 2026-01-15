import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Clock, CheckCircle, AlertCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from "sonner";

interface Homework {
  id: string;
  title: string;
  description: string | null;
  due_date: string;
  max_score: number | null;
  subjects: { name: string; icon: string; color: string } | null;
  classes: { name: string } | null;
}

interface Submission {
  homework_id: string;
  status: string;
  score: number | null;
}

const HomeworkPage = () => {
  const { profile, roles } = useAuth();
  const navigate = useNavigate();
  const [homework, setHomework] = useState<Homework[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');

  const isTeacher = roles.includes('teacher') || roles.includes('admin');

  useEffect(() => {
    const fetchData = async () => {
      if (!profile) return;
      setLoading(true);
      
      try {
        // Fetch homework
        const { data: homeworkData } = await supabase
          .from('homework')
          .select(`
            id, title, description, due_date, max_score,
            subjects (name, icon, color),
            classes (name)
          `)
          .order('due_date');

        if (homeworkData) {
          setHomework(homeworkData as unknown as Homework[]);
        }

        // Fetch submissions for student
        if (!isTeacher) {
          const { data: submissionsData } = await supabase
            .from('homework_submissions')
            .select('homework_id, status, score')
            .eq('student_id', profile.id);

          if (submissionsData) {
            setSubmissions(submissionsData);
          }
        }
      } catch (error) {
        console.error('Error fetching homework:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profile, isTeacher]);

  const getSubmissionStatus = (homeworkId: string) => {
    return submissions.find(s => s.homework_id === homeworkId);
  };

  const getStatusBadge = (submission: Submission | undefined, dueDate: string) => {
    const isPastDue = new Date(dueDate) < new Date();
    
    if (!submission) {
      return isPastDue 
        ? <span className="px-2 py-1 rounded-full bg-destructive/10 text-destructive text-xs font-medium">Просрочено</span>
        : <span className="px-2 py-1 rounded-full bg-warning/10 text-warning text-xs font-medium">Ожидает сдачи</span>;
    }
    
    switch (submission.status) {
      case 'graded':
        return <span className="px-2 py-1 rounded-full bg-success/10 text-success text-xs font-medium">Оценено: {submission.score}</span>;
      case 'submitted':
        return <span className="px-2 py-1 rounded-full bg-info/10 text-info text-xs font-medium">Отправлено</span>;
      case 'late':
        return <span className="px-2 py-1 rounded-full bg-destructive/10 text-destructive text-xs font-medium">Сдано с опозданием</span>;
      default:
        return <span className="px-2 py-1 rounded-full bg-muted text-muted-foreground text-xs font-medium">Ожидает</span>;
    }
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

  const handleSubmit = async (homeworkId: string) => {
    if (!profile) return;

    try {
      const { error } = await supabase
        .from('homework_submissions')
        .insert({
          homework_id: homeworkId,
          student_id: profile.id,
          status: 'submitted',
          submitted_at: new Date().toISOString(),
          content: 'Отправлено через платформу'
        });

      if (error) throw error;

      toast.success("Домашнее задание успешно сдано!");
      
      // Refresh submissions
      const { data } = await supabase
        .from('homework_submissions')
        .select('homework_id, status, score')
        .eq('student_id', profile.id);
      
      if (data) setSubmissions(data);
    } catch (error) {
      console.error('Error submitting homework:', error);
      toast.error("Ошибка при сдаче домашнего задания");
    }
  };

  const filteredHomework = homework.filter(hw => {
    if (filter === 'all') return true;
    const submission = getSubmissionStatus(hw.id);
    if (filter === 'pending') return !submission;
    if (filter === 'submitted') return submission?.status === 'submitted';
    if (filter === 'graded') return submission?.status === 'graded';
    return true;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Домашние задания</h1>
            <p className="text-muted-foreground">{homework.length} заданий</p>
          </div>
          {isTeacher && (
            <Button variant="hero" onClick={() => toast.info("Создание заданий скоро будет доступно!")}>
              <Plus className="w-4 h-4 mr-2" />
              Создать задание
            </Button>
          )}
        </div>

        {/* Filters */}
        {!isTeacher && (
          <div className="flex gap-2 flex-wrap">
            {[
              { key: 'all', label: 'Все' },
              { key: 'pending', label: 'К сдаче' },
              { key: 'submitted', label: 'Отправлено' },
              { key: 'graded', label: 'Оценено' },
            ].map((f) => (
              <Button
                key={f.key}
                variant={filter === f.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(f.key as typeof filter)}
              >
                {f.label}
              </Button>
            ))}
          </div>
        )}

        {/* Homework List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-card rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredHomework.length === 0 ? (
          <div className="bg-card rounded-2xl p-12 text-center border border-border/50">
            <div className="w-16 h-16 rounded-2xl bg-success/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Нет заданий</h3>
            <p className="text-muted-foreground">
              {filter === 'all' ? 'Домашние задания пока не назначены' : 'Нет заданий в этой категории'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredHomework.map((hw) => {
              const submission = getSubmissionStatus(hw.id);
              const isPastDue = new Date(hw.due_date) < new Date();
              
              return (
                <div 
                  key={hw.id}
                  className="bg-card rounded-2xl p-5 border border-border/50 hover:shadow-soft transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-lg text-sm font-medium ${hw.subjects?.color || 'bg-primary/10 text-primary'}`}>
                          {hw.subjects?.icon} {hw.subjects?.name}
                        </span>
                        {getStatusBadge(submission, hw.due_date)}
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">{hw.title}</h3>
                      {hw.description && (
                        <p className="text-muted-foreground text-sm mb-3 line-clamp-2">{hw.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>Срок: {formatDate(hw.due_date)}</span>
                        </div>
                        {hw.max_score && (
                          <span>Макс. балл: {hw.max_score}</span>
                        )}
                        {hw.classes?.name && (
                          <span>Класс: {hw.classes.name}</span>
                        )}
                      </div>
                    </div>
                    
                    {!isTeacher && !submission && !isPastDue && (
                      <Button variant="hero" size="sm" onClick={() => handleSubmit(hw.id)}>
                        Сдать
                      </Button>
                    )}
                    {isTeacher && (
                      <Button variant="outline" size="sm" onClick={() => toast.info("Проверка заданий скоро будет доступна!")}>
                        Проверить
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default HomeworkPage;
