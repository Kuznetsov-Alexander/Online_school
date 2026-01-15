import { useAuth } from '@/contexts/AuthContext';
import StudentDashboard from './StudentDashboard';
import TeacherDashboard from './TeacherDashboard';
import CuratorDashboard from './CuratorDashboard';
import ParentDashboard from './ParentDashboard';
import AdminDashboard from './AdminDashboard';

const Dashboard = () => {
  const { roles } = useAuth();

  // Priority: admin > teacher > curator > parent > student
  if (roles.includes('admin')) return <AdminDashboard />;
  if (roles.includes('teacher')) return <TeacherDashboard />;
  if (roles.includes('curator')) return <CuratorDashboard />;
  if (roles.includes('parent')) return <ParentDashboard />;
  return <StudentDashboard />;
};

export default Dashboard;
