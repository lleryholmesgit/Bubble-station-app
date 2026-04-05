import Link from "next/link";

export default async function OrderSuccessPage({
  searchParams
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="page-shell">
      <section className="success-card">
        <p className="eyebrow">Payment Complete</p>
        <h1>Order Submitted / 订单已提交</h1>
        <p>Your order number is <strong>{params.id ?? "BST-UNKNOWN"}</strong>.</p>
        <p>你的订单号是 <strong>{params.id ?? "BST-UNKNOWN"}</strong>。</p>
        <div className="success-actions">
          <Link className="button-primary" href="/">
            Back to Menu / 返回菜单
          </Link>
          <Link className="button-secondary" href="/admin/login">
            Merchant Login / 商家后台
          </Link>
        </div>
      </section>
    </main>
  );
}