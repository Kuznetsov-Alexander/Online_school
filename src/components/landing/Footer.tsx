import { Link } from "react-router-dom";
import { GraduationCap, Mail, Phone, MapPin } from "lucide-react";

const Footer = () => {
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (href.startsWith('#')) {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const links = {
    platform: [
      { label: "О платформе", href: "#features" },
      { label: "Предметы", href: "#subjects" },
      { label: "Как это работает", href: "#how-it-works" },
      { label: "Отзывы", href: "#testimonials" },
    ],
    support: [
      { label: "Помощь", href: "#" },
      { label: "FAQ", href: "#" },
      { label: "Контакты", href: "#" },
      { label: "Блог", href: "#" },
    ],
    legal: [
      { label: "Политика конфиденциальности", href: "#" },
      { label: "Пользовательское соглашение", href: "#" },
      { label: "Лицензия", href: "#" },
    ],
  };

  return (
    <footer id="contacts" className="bg-foreground text-background py-16">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl hero-gradient flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">
                Edu<span className="text-primary">Platform</span>
              </span>
            </Link>
            <p className="text-background/70 mb-6 max-w-sm">
              Современная онлайн-школа для учеников 1-11 классов. 
              Качественное образование в удобном формате.
            </p>
            <div className="space-y-3">
              <a href="tel:+78001234567" className="flex items-center gap-3 text-background/70 hover:text-primary transition-colors">
                <Phone className="w-5 h-5" />
                8 (800) 123-45-67
              </a>
              <a href="mailto:info@eduplatform.ru" className="flex items-center gap-3 text-background/70 hover:text-primary transition-colors">
                <Mail className="w-5 h-5" />
                info@eduplatform.ru
              </a>
              <div className="flex items-center gap-3 text-background/70">
                <MapPin className="w-5 h-5" />
                Москва, Россия
              </div>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Платформа</h4>
            <ul className="space-y-3">
              {links.platform.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    onClick={(e) => scrollToSection(e, link.href)}
                    className="text-background/70 hover:text-primary transition-colors cursor-pointer"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Поддержка</h4>
            <ul className="space-y-3">
              {links.support.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-background/70 hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Документы</h4>
            <ul className="space-y-3">
              {links.legal.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-background/70 hover:text-primary transition-colors text-sm">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-background/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-background/50 text-sm">
            © 2024 EduPlatform. Все права защищены.
          </p>
          <p className="text-background/50 text-sm">
            Лицензия на образовательную деятельность № 12345
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
