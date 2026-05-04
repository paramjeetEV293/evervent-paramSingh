import { AdminSimpleSection } from "@/components/admin/AdminSimpleSection";

export default function AdminSettingsPage() {
  return (
    <AdminSimpleSection
      title="Settings"
      subtitle="Configure security, billing defaults, notification rules, and workspace preferences"
      metrics={[
        { label: "Security checks", value: "8/8", progress: 100 },
        { label: "Notifications", value: "14", progress: 70 },
        { label: "Integrations", value: "5", progress: 56 }
      ]}
    />
  );
}