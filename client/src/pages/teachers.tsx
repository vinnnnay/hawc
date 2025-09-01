import { useState } from "react";
import Header from "@/components/layout/header";
import TeachersTable from "@/components/teachers/teachers-table";
import AddTeacherModal from "@/components/teachers/add-teacher-modal";

export default function TeachersPage() {
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);

  return (
    <div className="space-y-6">
      <Header
        title="Teachers Directory"
        subtitle="Manage teacher profiles and information"
        onAddTeacher={() => setShowAddTeacherModal(true)}
      />

      <TeachersTable />

      <AddTeacherModal
        open={showAddTeacherModal}
        onOpenChange={setShowAddTeacherModal}
      />
    </div>
  );
}
