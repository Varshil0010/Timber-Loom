import { redirect } from 'next/navigation';
import AdminHeader from '@/components/AdminHeader';
import CategoryCardGrid from '@/components/CategoryCardGrid';
import { currentAdmin } from '@/lib/auth';
import { getAdminDashboardData, hiddenAdminCategorySlugs } from '@/lib/dashboard';

export default async function CategoriesPage() {
  const admin = await currentAdmin();
  if (!admin) redirect('/login');
  const { categories } = await getAdminDashboardData();
  const visibleCategories = categories.filter(category => !hiddenAdminCategorySlugs.has(category.slug));
  return <>
    <AdminHeader username={admin.username} active="categories" />
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8"><CategoryCardGrid categories={visibleCategories} title="Categories" /></main>
  </>;
}
