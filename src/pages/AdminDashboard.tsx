import { useEffect, useState } from 'react';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  Shield,
  Plus,
  BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { supabase } from '@/integrations/supabase/client';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    students: 0,
    teachers: 0,
    classes: 0,
    subjects: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [profiles, userRoles, classes, subjects] = await Promise.all([
          supabase.from('profiles').select('*', { count: 'exact', head: true }),
          supabase.from('user_roles').select('role'),
          supabase.from('classes').select('*', { count: 'exact', head: true }),
          supabase.from('subjects').select('*', { count: 'exact', head: true }),
        ]);

        const students = userRoles.data?.filter(r => r.role === 'student').length || 0;
        const teachers = userRoles.data?.filter(r => r.role === 'teacher').length || 0;

        setStats({
          users: profiles.count || 0,
          students,
          teachers,
          classes: classes.count || 0,
          subjects: subjects.count || 0,
        });
      } catch (error) {
        console.error('Error fetching admin stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { label: "Всего пользователей", value: stats.users.toString(), icon: Users, color: "text-primary" },
    { label: "Учеников", value: stats.students.toString(), icon: GraduationCap, color: "text-info" },
    { label: "Преподавателей", value: stats.teachers.toString(), icon: BookOpen, color: "text-success" },
    { label: "Классов", value: stats.classes.toString(), icon: Shield, color: "text-warning" },
  ];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl hero-gradient flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Shield className="w-8 h-8 text-primary-foreground" />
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
          {statCards.map((stat) => (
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
            <span>Добавить пользователя</span>
          </Button>
          <Button variant="outline" size="lg" className="h-auto py-6 flex-col gap-2">
            <GraduationCap className="w-6 h-6" />
            <span>Создать класс</span>
          </Button>
          <Button variant="outline" size="lg" className="h-auto py-6 flex-col gap-2">
            <BookOpen className="w-6 h-6" />
            <span>Добавить предмет</span>
          </Button>
          <Button variant="outline" size="lg" className="h-auto py-6 flex-col gap-2">
            <BarChart3 className="w-6 h-6" />
            <span>Аналитика</span>
          </Button>
        </div>

        {/* Info Cards */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-2xl border border-border/50 p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Панель администратора
            </h3>
            <p className="text-muted-foreground mb-4">
              Добро пожаловать в панель управления платформой. Здесь вы можете управлять пользователями, 
              классами, предметами и следить за активностью на платформе.
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Предметов в системе:</span>
                <span className="font-medium">{stats.subjects}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Активных классов:</span>
                <span className="font-medium">{stats.classes}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Всего пользователей:</span>
                <span className="font-medium">{stats.users}</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl border border-primary/20 p-6">
            <h3 className="font-semibold text-lg mb-4">🚀 Быстрый старт</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-primary">1.</span>
                <span>Добавьте преподавателей и назначьте им предметы</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">2.</span>
                <span>Создайте классы и зачислите учеников</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">3.</span>
                <span>Назначьте кураторов для классов</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">4.</span>
                <span>Свяжите родителей с учениками</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">5.</span>
                <span>Преподаватели смогут создавать уроки и задания</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
