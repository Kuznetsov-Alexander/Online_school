-- Создаем enum для ролей пользователей
CREATE TYPE public.app_role AS ENUM ('student', 'teacher', 'curator', 'parent', 'admin');

-- Создаем enum для статуса урока
CREATE TYPE public.lesson_status AS ENUM ('scheduled', 'live', 'completed', 'cancelled');

-- Создаем enum для статуса домашнего задания
CREATE TYPE public.homework_status AS ENUM ('pending', 'submitted', 'graded', 'late');

-- Таблица профилей пользователей
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  patronymic TEXT DEFAULT '',
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Таблица ролей пользователей (отдельная для безопасности)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Таблица классов
CREATE TABLE public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  grade_level INTEGER NOT NULL CHECK (grade_level >= 1 AND grade_level <= 11),
  academic_year TEXT NOT NULL DEFAULT '2024-2025',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Таблица предметов
CREATE TABLE public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  icon TEXT DEFAULT '📚',
  color TEXT DEFAULT 'bg-primary/10 text-primary',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Привязка учеников к классам
CREATE TABLE public.student_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE NOT NULL,
  enrolled_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (student_id, class_id)
);

-- Привязка преподавателей к предметам
CREATE TABLE public.teacher_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE NOT NULL,
  UNIQUE (teacher_id, subject_id)
);

-- Привязка кураторов к классам
CREATE TABLE public.curator_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  curator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE NOT NULL,
  UNIQUE (curator_id, class_id)
);

-- Связь родитель-ребенок
CREATE TABLE public.parent_children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  child_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (parent_id, child_id)
);

-- Уроки (расписание)
CREATE TABLE public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE NOT NULL,
  teacher_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE NOT NULL,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 45,
  status lesson_status NOT NULL DEFAULT 'scheduled',
  video_url TEXT,
  recording_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Домашние задания
CREATE TABLE public.homework (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE NOT NULL,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE NOT NULL,
  teacher_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  max_score INTEGER DEFAULT 100,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Ответы на домашние задания
CREATE TABLE public.homework_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  homework_id UUID REFERENCES public.homework(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT,
  file_url TEXT,
  status homework_status NOT NULL DEFAULT 'pending',
  score INTEGER,
  feedback TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE,
  graded_at TIMESTAMP WITH TIME ZONE,
  graded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (homework_id, student_id)
);

-- Оценки
CREATE TABLE public.grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE NOT NULL,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  homework_id UUID REFERENCES public.homework(id) ON DELETE SET NULL,
  grade INTEGER NOT NULL CHECK (grade >= 1 AND grade <= 5),
  comment TEXT,
  graded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Сообщения / чаты
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  recipient_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Уведомления
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS на всех таблицах
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curator_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homework ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homework_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Функция проверки роли (security definer для избежания рекурсии)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Функция получения profile_id по auth user id
CREATE OR REPLACE FUNCTION public.get_profile_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.profiles WHERE user_id = _user_id LIMIT 1
$$;

-- Триггер для создания профиля при регистрации
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, first_name, last_name)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'first_name', ''),
    COALESCE(new.raw_user_meta_data ->> 'last_name', '')
  );
  
  -- Добавляем роль по умолчанию (student) если указана в metadata
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, COALESCE((new.raw_user_meta_data ->> 'role')::app_role, 'student'));
  
  RETURN new;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Триггер обновления updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies

-- Profiles: все могут видеть профили, редактировать только свой
CREATE POLICY "Profiles are viewable by authenticated users"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- User roles: только свои роли видны, админы видят все
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Classes: все аутентифицированные пользователи могут видеть классы
CREATE POLICY "Classes are viewable by authenticated users"
  ON public.classes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage classes"
  ON public.classes FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Subjects: все видят предметы
CREATE POLICY "Subjects are viewable by authenticated users"
  ON public.subjects FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage subjects"
  ON public.subjects FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Student classes
CREATE POLICY "Student classes viewable by relevant users"
  ON public.student_classes FOR SELECT
  TO authenticated
  USING (
    student_id = public.get_profile_id(auth.uid())
    OR public.has_role(auth.uid(), 'teacher')
    OR public.has_role(auth.uid(), 'curator')
    OR public.has_role(auth.uid(), 'admin')
  );

-- Teacher subjects
CREATE POLICY "Teacher subjects viewable by authenticated"
  ON public.teacher_subjects FOR SELECT
  TO authenticated
  USING (true);

-- Curator classes
CREATE POLICY "Curator classes viewable by authenticated"
  ON public.curator_classes FOR SELECT
  TO authenticated
  USING (true);

-- Parent children
CREATE POLICY "Parent children viewable by parent or admin"
  ON public.parent_children FOR SELECT
  TO authenticated
  USING (
    parent_id = public.get_profile_id(auth.uid())
    OR child_id = public.get_profile_id(auth.uid())
    OR public.has_role(auth.uid(), 'admin')
  );

-- Lessons: ученики видят свои, преподаватели и кураторы видят свои классы
CREATE POLICY "Lessons viewable by relevant users"
  ON public.lessons FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.student_classes sc 
      WHERE sc.class_id = lessons.class_id 
      AND sc.student_id = public.get_profile_id(auth.uid())
    )
    OR teacher_id = public.get_profile_id(auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.curator_classes cc 
      WHERE cc.class_id = lessons.class_id 
      AND cc.curator_id = public.get_profile_id(auth.uid())
    )
    OR public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'parent')
  );

CREATE POLICY "Teachers can manage lessons"
  ON public.lessons FOR ALL
  TO authenticated
  USING (
    teacher_id = public.get_profile_id(auth.uid())
    OR public.has_role(auth.uid(), 'admin')
  );

-- Homework
CREATE POLICY "Homework viewable by relevant users"
  ON public.homework FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.student_classes sc 
      WHERE sc.class_id = homework.class_id 
      AND sc.student_id = public.get_profile_id(auth.uid())
    )
    OR teacher_id = public.get_profile_id(auth.uid())
    OR public.has_role(auth.uid(), 'curator')
    OR public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'parent')
  );

CREATE POLICY "Teachers can manage homework"
  ON public.homework FOR ALL
  TO authenticated
  USING (
    teacher_id = public.get_profile_id(auth.uid())
    OR public.has_role(auth.uid(), 'admin')
  );

-- Homework submissions
CREATE POLICY "Students can manage own submissions"
  ON public.homework_submissions FOR ALL
  TO authenticated
  USING (student_id = public.get_profile_id(auth.uid()));

CREATE POLICY "Teachers can view and grade submissions"
  ON public.homework_submissions FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'teacher')
    OR public.has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Teachers can update submissions for grading"
  ON public.homework_submissions FOR UPDATE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'teacher')
    OR public.has_role(auth.uid(), 'admin')
  );

-- Grades
CREATE POLICY "Students can view own grades"
  ON public.grades FOR SELECT
  TO authenticated
  USING (
    student_id = public.get_profile_id(auth.uid())
    OR public.has_role(auth.uid(), 'teacher')
    OR public.has_role(auth.uid(), 'curator')
    OR public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'parent')
  );

CREATE POLICY "Teachers can manage grades"
  ON public.grades FOR ALL
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'teacher')
    OR public.has_role(auth.uid(), 'admin')
  );

-- Messages
CREATE POLICY "Users can view own messages"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    sender_id = public.get_profile_id(auth.uid())
    OR recipient_id = public.get_profile_id(auth.uid())
  );

CREATE POLICY "Users can send messages"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (sender_id = public.get_profile_id(auth.uid()));

CREATE POLICY "Users can update own sent messages"
  ON public.messages FOR UPDATE
  TO authenticated
  USING (
    sender_id = public.get_profile_id(auth.uid())
    OR recipient_id = public.get_profile_id(auth.uid())
  );

-- Notifications
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (user_id = public.get_profile_id(auth.uid()));

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (user_id = public.get_profile_id(auth.uid()));

-- Добавляем демо-данные для предметов
INSERT INTO public.subjects (name, icon, color) VALUES
  ('Математика', '📐', 'bg-blue-500/10 text-blue-600'),
  ('Русский язык', '📝', 'bg-red-500/10 text-red-600'),
  ('Английский язык', '🇬🇧', 'bg-purple-500/10 text-purple-600'),
  ('Физика', '⚡', 'bg-yellow-500/10 text-yellow-600'),
  ('Химия', '🧪', 'bg-green-500/10 text-green-600'),
  ('Биология', '🌿', 'bg-lime-500/10 text-lime-600'),
  ('История', '📚', 'bg-amber-500/10 text-amber-600'),
  ('Литература', '📖', 'bg-rose-500/10 text-rose-600'),
  ('География', '🌍', 'bg-teal-500/10 text-teal-600'),
  ('Обществознание', '🏛️', 'bg-indigo-500/10 text-indigo-600'),
  ('Информатика', '💻', 'bg-sky-500/10 text-sky-600'),
  ('Окружающий мир', '🌸', 'bg-pink-500/10 text-pink-600');

-- Добавляем демо-классы
INSERT INTO public.classes (name, grade_level, academic_year) VALUES
  ('1-А', 1, '2024-2025'),
  ('1-Б', 1, '2024-2025'),
  ('2-А', 2, '2024-2025'),
  ('3-А', 3, '2024-2025'),
  ('4-А', 4, '2024-2025'),
  ('5-А', 5, '2024-2025'),
  ('6-А', 6, '2024-2025'),
  ('7-А', 7, '2024-2025'),
  ('7-Б', 7, '2024-2025'),
  ('8-А', 8, '2024-2025'),
  ('9-А', 9, '2024-2025'),
  ('10-А', 10, '2024-2025'),
  ('11-А', 11, '2024-2025');

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;