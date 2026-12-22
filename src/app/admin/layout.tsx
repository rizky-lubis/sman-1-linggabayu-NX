import { session } from "@/data/access";
import Sidebar from "./Sidebar";
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await session();
  if (!user) return children;
  return (
    <div className="adminShell wrap">
      <Sidebar role={user.role} />
      <div>{children}</div>
    </div>
  );
}
