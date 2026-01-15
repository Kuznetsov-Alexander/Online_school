import { 
  Video, 
  FileText, 
  MessageCircle, 
  BarChart3, 
  Calendar, 
  Shield,
  Laptop,
  Users
} from "lucide-react";

const Features = () => {
  const features = [
    {
      icon: Video,
      title: "Онлайн-уроки",
      description: "Интерактивные вебинары с возможностью задавать вопросы в реальном времени",
      color: "bg-primary/10 text-primary",
    },
    {
      icon: FileText,
      title: "Домашние задания",
      description: "Автоматическая и ручная проверка заданий с подробными комментариями",
      color: "bg-accent/10 text-accent",
    },
    {
      icon: MessageCircle,
      title: "Чат с куратором",
      description: "Персональный куратор для каждого ученика — поддержка 24/7",
      color: "bg-success/10 text-success",
    },
    {
      icon: BarChart3,
      title: "Аналитика прогресса",
      description: "Детальная статистика успеваемости и рекомендации по улучшению",
      color: "bg-info/10 text-info",
    },
    {
      icon: Calendar,
      title: "Гибкое расписание",
      description: "Удобный календарь с напоминаниями о всех уроках и дедлайнах",
      color: "bg-warning/10 text-warning",
    },
    {
      icon: Shield,
      title: "Безопасность",
      description: "Защищённая платформа с контролем доступа для родителей",
      color: "bg-primary/10 text-primary",
    },
    {
      icon: Laptop,
      title: "Записи уроков",
      description: "Все уроки сохраняются — можно пересмотреть в любое время",
      color: "bg-accent/10 text-accent",
    },
    {
      icon: Users,
      title: "Работа в группах",
      description: "Групповые проекты и командная работа над заданиями",
      color: "bg-success/10 text-success",
    },
  ];

  return (
    <section id="features" className="py-20 md:py-32 relative">
      <div className="absolute inset-0 soft-gradient opacity-30" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            Возможности платформы
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Всё для успешного{" "}
            <span className="gradient-text">обучения</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Современные инструменты, которые делают образование эффективным и увлекательным
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group bg-card rounded-2xl p-6 border border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-14 h-14 rounded-xl ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-foreground">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
