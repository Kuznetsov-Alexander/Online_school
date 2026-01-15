import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  GraduationCap, 
  Home, 
  Calendar, 
  BookOpen, 
  FileText, 
  BarChart3, 
  MessageCircle, 
  Settings,
  Bell,
  LogOut,
  ChevronLeft,
  ChevronRight,
  User,
  Users,
  Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, roles, signOut } = useAuth();

  const getRoleLabel = () => {
    if (roles.includes('admin')) return 'Администратор';
    if (roles.includes('teacher')) return 'Преподаватель';
    if (roles.includes('curator')) return 'Куратор';
    if (roles.includes('parent')) return 'Родитель';
    return 'Ученик';
  };

  const getNavItems = () => {
    const baseItems = [
      { icon: Home, label: "Главная", href: "/dashboard" },
      { icon: Calendar, label: "Расписание", href: "/dashboard/schedule" },
    ];

    if (roles.includes('student')) {
      return [
        ...baseItems,
        { icon: BookOpen, label: "Мои уроки", href: "/dashboard/lessons" },
        { icon: FileText, label: "Домашние задания", href: "/dashboard/homework" },
        { icon: BarChart3, label: "Успеваемость", href: "/dashboard/grades" },
        { icon: MessageCircle, label: "Сообщения", href: "/dashboard/messages" },
      ];
    }

    if (roles.includes('teacher')) {
      return [
        ...baseItems,
        { icon: BookOpen, label: "Мои уроки", href: "/dashboard/lessons" },
        { icon: FileText, label: "Домашние задания", href: "/dashboard/homework" },
        { icon: Users, label: "Мои классы", href: "/dashboard/classes" },
        { icon: BarChart3, label: "Журнал", href: "/dashboard/grades" },
        { icon: MessageCircle, label: "Сообщения", href: "/dashboard/messages" },
      ];
    }

    if (roles.includes('curator')) {
      return [
        ...baseItems,
        { icon: Users, label: "Мои ученики", href: "/dashboard/students" },
        { icon: BarChart3, label: "Успеваемость", href: "/dashboard/grades" },
        { icon: MessageCircle, label: "Сообщения", href: "/dashboard/messages" },
      ];
    }

    if (roles.includes('parent')) {
      return [
        ...baseItems,
        { icon: Users, label: "Дети", href: "/dashboard/children" },
        { icon: BarChart3, label: "Успеваемость", href: "/dashboard/grades" },
        { icon: MessageCircle, label: "Сообщения", href: "/dashboard/messages" },
      ];
    }

    if (roles.includes('admin')) {
      return [
        ...baseItems,
        { icon: Users, label: "Пользователи", href: "/dashboard/users" },
        { icon: BookOpen, label: "Классы", href: "/dashboard/classes" },
        { icon: Shield, label: "Управление", href: "/dashboard/admin" },
        { icon: BarChart3, label: "Аналитика", href: "/dashboard/analytics" },
      ];
    }

    return baseItems;
  };

  const navItems = getNavItems();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const displayName = profile 
    ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Пользователь'
    : 'Пользователь';

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed left-0 top-0 h-full bg-sidebar border-r border-sidebar-border z-40 transition-all duration-300",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl hero-gradient flex items-center justify-center shadow-soft">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
              {!collapsed && (
                <span className="text-lg font-bold text-sidebar-foreground">
                  Edu<span className="text-primary">Platform</span>
                </span>
              )}
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200",
                    isActive 
                      ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-soft" 
                      : "text-sidebar-foreground hover:bg-sidebar-accent"
                  )}
                >
                  <item.icon className={cn("w-5 h-5 flex-shrink-0", collapsed && "mx-auto")} />
                  {!collapsed && <span className="font-medium">{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          {/* Bottom actions */}
          <div className="p-3 border-t border-sidebar-border space-y-1">
            <Link
              to="/dashboard/settings"
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
            >
              <Settings className={cn("w-5 h-5 flex-shrink-0", collapsed && "mx-auto")} />
              {!collapsed && <span className="font-medium">Настройки</span>}
            </Link>
            <button 
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className={cn("w-5 h-5 flex-shrink-0", collapsed && "mx-auto")} />
              {!collapsed && <span className="font-medium">Выйти</span>}
            </button>
          </div>

          {/* Collapse toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-background border border-border shadow-soft flex items-center justify-center hover:bg-secondary transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className={cn("flex-1 transition-all duration-300", collapsed ? "ml-20" : "ml-64")}>
        {/* Header */}
        <header className="h-16 bg-background/80 backdrop-blur-xl border-b border-border sticky top-0 z-30">
          <div className="h-full px-6 flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-foreground">
                Добро пожаловать, {displayName}! 👋
              </h1>
              <p className="text-sm text-muted-foreground">{getRoleLabel()}</p>
            </div>

            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative"
                onClick={() => navigate('/dashboard/messages')}
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-accent" />
              </Button>
              
              <div className="flex items-center gap-3 pl-3 border-l border-border">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  {profile?.avatar_url ? (
                    <img 
                      src={profile.avatar_url} 
                      alt={displayName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5 text-primary" />
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
