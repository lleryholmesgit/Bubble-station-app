import { AdminLoginForm } from "@/components/admin-login-form";

export default function AdminLoginPage() {
  return (
    <main className="admin-auth-page">
      <section className="admin-auth-card">
        <p className="eyebrow">Merchant Access</p>
        <h1>Merchant Sign In / 商家登录</h1>
        <p>Default password comes from `ADMIN_PASSWORD`, or falls back to `bubble123`.</p>
        <p>默认密码读取 `ADMIN_PASSWORD`，未设置时使用 `bubble123`。</p>
        <AdminLoginForm />
      </section>
    </main>
  );
}