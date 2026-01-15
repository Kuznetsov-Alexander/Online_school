import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const Subjects = () => {
  const navigate = useNavigate();

  const subjects = [
    { name: "Математика", icon: "📐", lessons: 156, color: "from-blue-500/20 to-cyan-500/20" },
    { name: "Русский язык", icon: "📝", lessons: 142, color: "from-red-500/20 to-orange-500/20" },
    { name: "Английский", icon: "🇬🇧", lessons: 168, color: "from-purple-500/20 to-pink-500/20" },
    { name: "Физика", icon: "⚡", lessons: 98, color: "from-yellow-500/20 to-amber-500/20" },
    { name: "Химия", icon: "🧪", lessons: 87, color: "from-green-500/20 to-emerald-500/20" },
    { name: "Биология", icon: "🌿", lessons: 94, color: "from-lime-500/20 to-green-500/20" },
    { name: "История", icon: "📚", lessons: 112, color: "from-amber-500/20 to-yellow-500/20" },
    { name: "Литература", icon: "📖", lessons: 108, color: "from-rose-500/20 to-red-500/20" },
    { name: "География", icon: "🌍", lessons: 76, color: "from-teal-500/20 to-cyan-500/20" },
    { name: "Обществознание", icon: "🏛️", lessons: 84, color: "from-indigo-500/20 to-purple-500/20" },
    { name: "Информатика", icon: "💻", lessons: 92, color: "from-sky-500/20 to-blue-500/20" },
    { name: "Окружающий мир", icon: "🌸", lessons: 64, color: "from-pink-500/20 to-rose-500/20" },
  ];

  const handleViewSubjects = () => {
    navigate('/auth?mode=signup');
  };

  return (
    <section id="subjects" className="py-20 md:py-32 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            Учебная программа
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Все школьные{" "}
            <span className="gradient-text">предметы</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Полная общеобразовательная программа с 1 по 11 класс по ФГОС
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {subjects.map((subject, index) => (
            <div
              key={subject.name}
              className={`group relative bg-gradient-to-br ${subject.color} rounded-2xl p-5 border border-border/30 hover:border-primary/40 hover:shadow-lg cursor-pointer transition-all duration-300 animate-scale-in`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                {subject.icon}
              </div>
              <h3 className="font-semibold text-foreground mb-1 text-sm">
                {subject.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {subject.lessons} уроков
              </p>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button variant="hero" size="lg" onClick={handleViewSubjects}>
            Смотреть все предметы
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Subjects;
