import { PatientTable } from "@/components/patients/PatientTable";

export default function PatientsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">患者管理</h1>
      <PatientTable />
    </div>
  );
}
