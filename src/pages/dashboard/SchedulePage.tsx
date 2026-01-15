import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface Lesson {
  id: string;
  title: string;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
  subjects: { name: string; icon: string; color: string } | null;
  profiles: { first_name: string; last_name: string } | null;
  classes: { name: string; grade_level: number } | null;
}

const SchedulePage = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(today.setDate(diff));
  });

  const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  useEffect(() => {
    const fetchLessons = async () => {
      if (!profile) return;
      setLoading(true);
      
      try {
        const weekEnd = new Date(currentWeekStart);
        weekEnd.setDate(weekEnd.getDate() + 7);

        const { data } = await supabase
          .from('lessons')
          .select(`
            id, title, scheduled_at, duration_minutes, status,
            subjects (name, icon, color),
            profiles!lessons_teacher_id_fkey (first_name, last_name),
            classes (name, grade_level)
          `)
          .gte('scheduled_at', currentWeekStart.toISOString())
          .lt('scheduled_at', weekEnd.toISOString())
          .order('scheduled_at');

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
  }, [profile, currentWeekStart]);

  const goToPreviousWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() - 7);
    setCurrentWeekStart(newStart);
  };

  const goToNextWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + 7);
    setCurrentWeekStart(newStart);
  };

  const getDaysOfWeek = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(currentWeekStart);
      day.setDate(day.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const getLessonsForDay = (date: Date) => {
    return lessons.filter(lesson => {
      const lessonDate = new Date(lesson.scheduled_at);
      return lessonDate.toDateString() === date.toDateString();
    });
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  const isToday = (date: Date) => {
    return date.toDateString() === new Date().toDateString();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Расписание</h1>
            <p className="text-muted-foreground">
              {currentWeekStart.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })} - {
                new Date(currentWeekStart.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
              }
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={goToPreviousWeek}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" onClick={() => setCurrentWeekStart(() => {
              const today = new Date();
              const day = today.getDay();
              const diff = today.getDate() - day + (day === 0 ? -6 : 1);
              return new Date(today.setDate(diff));
            })}>
              Сегодня
            </Button>
            <Button variant="outline" size="icon" onClick={goToNextWeek}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Week Grid */}
        <div className="grid grid-cols-7 gap-4">
          {getDaysOfWeek().map((day, index) => (
            <div key={index} className="text-center">
              <div className={`text-sm font-medium mb-2 ${isToday(day) ? 'text-primary' : 'text-muted-foreground'}`}>
                {weekDays[index]}
              </div>
              <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center font-semibold ${
                isToday(day) ? 'bg-primary text-primary-foreground' : 'text-foreground'
              }`}>
                {day.getDate()}
              </div>
            </div>
          ))}
        </div>

        {/* Lessons Grid */}
        <div className="grid grid-cols-7 gap-4 min-h-[400px]">
          {getDaysOfWeek().map((day, index) => {
            const dayLessons = getLessonsForDay(day);
            return (
              <div 
                key={index} 
                className={`bg-card rounded-xl border p-3 ${isToday(day) ? 'border-primary/30' : 'border-border/50'}`}
              >
                {loading ? (
                  <div className="h-20 animate-pulse bg-muted rounded-lg" />
                ) : dayLessons.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">Нет уроков</p>
                ) : (
                  <div className="space-y-2">
                    {dayLessons.map((lesson) => (
                      <div 
                        key={lesson.id}
                        className={`p-2 rounded-lg text-xs cursor-pointer hover:opacity-80 transition-opacity ${
                          lesson.subjects?.color || 'bg-primary/10 text-primary'
                        }`}
                      >
                        <div className="flex items-center gap-1 mb-1">
                          <Clock className="w-3 h-3" />
                          <span className="font-medium">{formatTime(lesson.scheduled_at)}</span>
                        </div>
                        <div className="font-medium line-clamp-1">
                          {lesson.subjects?.icon} {lesson.subjects?.name || lesson.title}
                        </div>
                        {lesson.profiles && (
                          <div className="text-[10px] opacity-70 mt-1">
                            {lesson.profiles.first_name} {lesson.profiles.last_name?.[0]}.
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SchedulePage;
