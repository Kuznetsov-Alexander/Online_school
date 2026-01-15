import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Play, ArrowRight, Users, BookOpen, Award } from "lucide-react";
import heroImage from "@/assets/hero-illustration.png";

const Hero = () => {
  const navigate = useNavigate();

  const stats = [
    { icon: Users, value: "50 000+", label: "Учеников" },
    { icon: BookOpen, value: "1 000+", label: "Уроков" },
    { icon: Award, value: "98%", label: "Успеваемость" },
  ];

  const handleStartFree = () => {
    navigate('/auth?mode=signup');
  };

  const handleWatchVideo = () => {
    // Scroll to how-it-works section or open a video modal
    const element = document.querySelector('#how-it-works');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative pt-24 md:pt-32 pb-16 md:pb-24 overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 soft-gradient opacity-50" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse-soft" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse-soft" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Content */}
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              Запись на 2024/25 учебный год открыта
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Качественное образование{" "}
              <span className="gradient-text">онлайн</span> для каждого школьника
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl">
              Полноценная общеобразовательная школа с 1 по 11 класс. 
              Интерактивные уроки, опытные преподаватели и индивидуальный подход.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Button variant="hero" size="xl" onClick={handleStartFree}>
                Начать бесплатно
                <ArrowRight className="w-5 h-5" />
              </Button>
              <Button variant="outline" size="xl" className="gap-3" onClick={handleWatchVideo}>
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Play className="w-4 h-4 text-primary ml-0.5" />
                </div>
                Смотреть видео
              </Button>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <stat.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="relative z-10">
              <img
                src={heroImage}
                alt="Счастливые ученики за компьютерами"
                className="w-full rounded-2xl shadow-xl"
              />
            </div>
            
            {/* Floating cards */}
            <div className="absolute -left-4 top-1/4 glass-card rounded-xl p-4 animate-float hidden md:block">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
                  <Award className="w-5 h-5 text-success" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Отличный результат!</div>
                  <div className="text-xs text-muted-foreground">5 за контрольную</div>
                </div>
              </div>
            </div>

            <div className="absolute -right-4 bottom-1/4 glass-card rounded-xl p-4 animate-float hidden md:block" style={{ animationDelay: "1s" }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-info/20 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-info" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Урок начинается</div>
                  <div className="text-xs text-muted-foreground">Математика через 5 мин</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
