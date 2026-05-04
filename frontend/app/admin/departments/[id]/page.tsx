import { AdminDepartmentForm } from "@/components/admin/AdminDepartmentForm";

interface EditDepartmentPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditDepartmentPage({ params }: EditDepartmentPageProps) {
  const { id } = await params;

  return <AdminDepartmentForm departmentId={id} />;
}