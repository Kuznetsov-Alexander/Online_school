import { Star, Quote } from "lucide-react";

const Testimonials = () => {
  const testimonials = [
    {
      name: "Анна Петрова",
      role: "Мама ученика 7 класса",
      avatar: "👩",
      rating: 5,
      text: "Сын перешёл на домашнее обучение и учится здесь уже второй год. Успеваемость выросла, появился интерес к учёбе. Очень довольны!",
    },
    {
      name: "Михаил Сидоров",
      role: "Ученик 10 класса",
      avatar: "👨‍🎓",
      rating: 5,
      text: "Классные учителя, которые объясняют понятно. Можно пересматривать уроки сколько угодно раз. Готовлюсь к ЕГЭ без репетиторов.",
    },
    {
      name: "Елена Козлова",
      role: "Мама ученицы 3 класса",
      avatar: "👩‍👧",
      rating: 5,
      text: "Дочка с удовольствием учится! Интерактивные уроки, красивый интерфейс. Куратор всегда на связи и помогает с любыми вопросами.",
    },
  ];

  return (
    <section id="testimonials" className="py-20 md:py-32 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            Отзывы
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Что говорят наши{" "}
            <span className="gradient-text">ученики</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Более 50 000 семей уже выбрали нашу платформу
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((item, index) => (
            <div
              key={item.name}
              className="relative bg-background rounded-2xl p-8 border border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <Quote className="absolute top-6 right-6 w-10 h-10 text-primary/10" />
              
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: item.rating }).map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-warning text-warning" />
                ))}
              </div>

              <p className="text-foreground mb-6 leading-relaxed">
                "{item.text}"
              </p>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl">
                  {item.avatar}
                </div>
                <div>
                  <div className="font-semibold text-foreground">{item.name}</div>
                  <div className="text-sm text-muted-foreground">{item.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
