import ProtectedAdminRoute from "@/admin/ProtectedAdminRoute";
import AdminLayout from "@/admin/AdminLayout";

export default function ProtectedAdminLayout({ children }) {
  return (
    <ProtectedAdminRoute>
      <AdminLayout />
      {children}
    </ProtectedAdminRoute>
  );
}
