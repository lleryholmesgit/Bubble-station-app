import Image from "next/image";
import { MenuApp } from "@/components/menu-app";
import { getMenuData } from "@/lib/db";

export default function HomePage() {
  const menu = getMenuData();

  return (
    <main className="page-shell page-illustrated">
      <section className="hero hero-single">
        <div className="hero-copy hero-brand-row">
          <div className="logo-wrap">
            <Image alt="Bubble Station logo" className="logo-image" height={160} src="/logo.jpg" width={160} />
          </div>
          <div className="hero-center-copy">
            <h1>Order Bubble Station</h1>
            <p className="hero-subline">点一杯会发光的奶茶~</p>
          </div>
          <div className="hours-block">
            <p className="hours-en">Tue to Sat, 11:00 AM - 7:00 PM</p>
            <p className="hours-zh">周二到周六 早11点到晚7点</p>
          </div>
        </div>
      </section>

      <MenuApp menu={menu} />

      <section className="allergy-card playful-card">
        <h2>Allergy Notice / 过敏提示</h2>
        <p>Before placing your order, please inform our staff if anyone in your party has a food allergy.</p>
        <p>下单前如同行人员有食物过敏，请提前告知店员。</p>
      </section>
    </main>
  );
}
