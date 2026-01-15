import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";

const CTA = () => {
  const navigate = useNavigate();

  const benefits = [
    "Бесплатный пробный период 7 дней",
    "Без привязки банковской карты",
    "Персональный куратор с первого дня",
  ];

  const handleTryFree = () => {
    navigate('/auth?mode=signup');
  };

  const handleContact = () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  return (
    <section className="py-20 md:py-32 relative overflow-hidden">
      <div className="absolute inset-0 hero-gradient opacity-10" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Начните обучение{" "}
            <span className="gradient-text">прямо сейчас</span>
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Присоединяйтесь к тысячам учеников, которые уже получают качественное образование онлайн
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-10">
            {benefits.map((benefit) => (
              <div
                key={benefit}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 text-success text-sm font-medium"
              >
                <CheckCircle className="w-4 h-4" />
                {benefit}
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="hero" size="xl" onClick={handleTryFree}>
              Попробовать бесплатно
              <ArrowRight className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="xl" onClick={handleContact}>
              Связаться с нами
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
