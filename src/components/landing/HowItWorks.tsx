import { UserPlus, Calendar, Video, Award } from "lucide-react";

const HowItWorks = () => {
  const steps = [
    {
      icon: UserPlus,
      step: "01",
      title: "Регистрация",
      description: "Создайте аккаунт и выберите класс для ребёнка. Это займёт всего пару минут.",
    },
    {
      icon: Calendar,
      step: "02",
      title: "Расписание",
      description: "Получите персональное расписание занятий и познакомьтесь с куратором.",
    },
    {
      icon: Video,
      step: "03",
      title: "Обучение",
      description: "Посещайте онлайн-уроки, выполняйте домашние задания и общайтесь с учителями.",
    },
    {
      icon: Award,
      step: "04",
      title: "Результат",
      description: "Получайте оценки, аттестаты государственного образца и достигайте целей.",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 md:py-32 relative overflow-hidden">
      <div className="absolute inset-0 soft-gradient opacity-50" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            Как это работает
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Простой старт за{" "}
            <span className="gradient-text">4 шага</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Начните обучение уже сегодня — регистрация и первый урок бесплатно
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((item, index) => (
            <div key={item.step} className="relative group">
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-full w-full h-0.5 bg-gradient-to-r from-primary/30 to-transparent z-0" />
              )}
              
              <div className="relative z-10 text-center">
                <div className="relative inline-flex mb-6">
                  <div className="w-20 h-20 rounded-2xl hero-gradient flex items-center justify-center shadow-lg group-hover:shadow-glow transition-shadow">
                    <item.icon className="w-10 h-10 text-primary-foreground" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground text-sm font-bold shadow-md">
                    {item.step}
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-foreground">
                  {item.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
