import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Play, Clock, Plus, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from "sonner";

interface Lesson {
  id: string;
  title: string;
  description: string | null;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
  video_url: string | null;
  recording_url: string | null;
  subjects: { name: string; icon: string; color: string } | null;
  profiles: { first_name: string; last_name: string } | null;
  classes: { name: string; grade_level: number } | null;
}

const LessonsPage = () => {
  const { profile, roles } = useAuth();
  const navigate = useNavigate();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'upcoming' | 'live' | 'completed'>('upcoming');

  const isTeacher = roles.includes('teacher') || roles.includes('admin');

  useEffect(() => {
    const fetchLessons = async () => {
      if (!profile) return;
      setLoading(true);
      
      try {
        let query = supabase
          .from('lessons')
          .select(`
            id, title, description, scheduled_at, duration_minutes, status, video_url, recording_url,
            subjects (name, icon, color),
            profiles!lessons_teacher_id_fkey (first_name, last_name),
            classes (name, grade_level)
          `)
          .order('scheduled_at', { ascending: filter !== 'completed' });

        if (filter === 'upcoming') {
          query = query.in('status', ['scheduled']);
        } else if (filter === 'live') {
          query = query.eq('status', 'live');
        } else if (filter === 'completed') {
          query = query.eq('status', 'completed');
        }

        const { data } = await query;

        if (data) {
          setLessons(data as unknown as Lesson[]);
        }
      } catch (error) {
        console.error('Error fetching lessons:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLessons();
  }, [profile, filter]);

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let dateLabel = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    if (date.toDateString() === today.toDateString()) dateLabel = 'Сегодня';
    if (date.toDateString() === tomorrow.toDateString()) dateLabel = 'Завтра';

    const timeLabel = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    
    return `${dateLabel}, ${timeLabel}`;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'live':
        return <span className="px-2 py-1 rounded-full bg-accent/10 text-accent text-xs font-medium animate-pulse">🔴 В эфире</span>;
      case 'completed':
        return <span className="px-2 py-1 rounded-full bg-success/10 text-success text-xs font-medium">Завершён</span>;
      case 'cancelled':
        return <span className="px-2 py-1 rounded-full bg-destructive/10 text-destructive text-xs font-medium">Отменён</span>;
      default:
        return <span className="px-2 py-1 rounded-full bg-muted text-muted-foreground text-xs font-medium">Запланирован</span>;
    }
  };

  const handleJoinLesson = (lesson: Lesson) => {
    if (lesson.video_url) {
      window.open(lesson.video_url, '_blank');
    } else {
      toast.info("Ссылка на урок скоро появится");
    }
  };

  const handleWatchRecording = (lesson: Lesson) => {
    if (lesson.recording_url) {
      window.open(lesson.recording_url, '_blank');
    } else {
      toast.info("Запись урока пока недоступна");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Уроки</h1>
            <p className="text-muted-foreground">{lessons.length} уроков</p>
          </div>
          {isTeacher && (
            <Button variant="hero" onClick={() => toast.info("Создание уроков скоро будет доступно!")}>
              <Plus className="w-4 h-4 mr-2" />
              Создать урок
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="flex gap-2 flex-wrap">
          {[
            { key: 'upcoming', label: 'Предстоящие' },
            { key: 'live', label: '🔴 В эфире' },
            { key: 'completed', label: 'Записи' },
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

        {/* Lessons List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-card rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : lessons.length === 0 ? (
          <div className="bg-card rounded-2xl p-12 text-center border border-border/50">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Нет уроков</h3>
            <p className="text-muted-foreground">
              {filter === 'upcoming' ? 'Нет запланированных уроков' : 
               filter === 'live' ? 'Сейчас нет уроков в эфире' : 
               'Нет записей уроков'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {lessons.map((lesson) => (
              <div 
                key={lesson.id}
                className={`bg-card rounded-2xl p-5 border hover:shadow-soft transition-shadow ${
                  lesson.status === 'live' ? 'border-accent/50 bg-accent/5' : 'border-border/50'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${lesson.subjects?.color || 'bg-primary/10 text-primary'}`}>
                        {lesson.subjects?.icon} {lesson.subjects?.name}
                      </span>
                      {getStatusBadge(lesson.status)}
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{lesson.title}</h3>
                    {lesson.description && (
                      <p className="text-muted-foreground text-sm mb-3 line-clamp-2">{lesson.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{formatDateTime(lesson.scheduled_at)}</span>
                      </div>
                      <span>{lesson.duration_minutes} мин</span>
                      {lesson.profiles && (
                        <span>{lesson.profiles.first_name} {lesson.profiles.last_name}</span>
                      )}
                      {lesson.classes && (
                        <span>{lesson.classes.name}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    {lesson.status === 'live' && (
                      <Button variant="hero" size="sm" onClick={() => handleJoinLesson(lesson)}>
                        <Play className="w-4 h-4 mr-1" />
                        Войти
                      </Button>
                    )}
                    {lesson.status === 'completed' && (
                      <Button variant="outline" size="sm" onClick={() => handleWatchRecording(lesson)}>
                        <Video className="w-4 h-4 mr-1" />
                        Запись
                      </Button>
                    )}
                    {lesson.status === 'scheduled' && (
                      <Button variant="outline" size="sm" disabled>
                        Скоро
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default LessonsPage;
