import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { AdminDashboard } from "@/components/admin-dashboard";
import { getOrders } from "@/lib/db";
import { verifyAdminSession } from "@/lib/auth";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("bubble-admin-session")?.value;

  if (!token || !verifyAdminSession(token)) {
    redirect("/admin/login");
  }

  const orders = getOrders();

  return (
    <main className="admin-page">
      <div className="admin-header">
        <div>
          <p className="eyebrow">Order Console</p>
          <h1>Merchant Dashboard / 商家后台</h1>
        </div>
        <form action="/api/admin/logout" method="post">
          <button className="button-secondary" type="submit">
            Sign out / 退出登录
          </button>
        </form>
      </div>
      <AdminDashboard initialOrders={orders} />
    </main>
  );
}