import Header from "@/components/layout/header";
import UsersTable from "@/components/users/users-table";

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <Header
        title="User Management"
        subtitle="Manage user accounts and authentication"
      />

      <UsersTable />
    </div>
  );
}
