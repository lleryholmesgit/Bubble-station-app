"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  AddonOption,
  CartItem,
  ChoiceOption,
  LocaleLabel,
  MenuCategory,
  MenuData,
  MenuItem,
  SizeOption
} from "@/lib/types";
import { dictionary } from "@/lib/i18n";
import { formatCurrency, formatOrderId } from "@/lib/utils";
import { buildCartItem, calculateCartSubtotal } from "@/lib/pricing";

type CategoryConfig = {
  itemId: string;
  sizeId: string;
  sugarLevelId: string;
  temperatureId: string;
  selectedAddons: string[];
};

const defaultOrderForm = {
  customerName: "",
  phone: "",
  pickupTimeId: "11am",
  note: ""
};

export function MenuApp({ menu }: { menu: MenuData }) {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [configs, setConfigs] = useState<Record<string, CategoryConfig>>(() => createDefaultConfigs(menu));
  const [orderForm, setOrderForm] = useState(defaultOrderForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totals = useMemo(() => calculateCartSubtotal(cart), [cart]);
  const pickupTime = menu.pickupTimes.find((option) => option.id === orderForm.pickupTimeId) ?? menu.pickupTimes[0];

  function updateConfig(categoryId: string, patch: Partial<CategoryConfig>) {
    setConfigs((current) => ({
      ...current,
      [categoryId]: {
        ...current[categoryId],
        ...patch
      }
    }));
  }

  function toggleAddon(categoryId: string, addonId: string) {
    setConfigs((current) => {
      const config = current[categoryId];
      const selectedAddons = config.selectedAddons.includes(addonId)
        ? config.selectedAddons.filter((id) => id !== addonId)
        : [...config.selectedAddons, addonId];

      return {
        ...current,
        [categoryId]: {
          ...config,
          selectedAddons
        }
      };
    });
  }

  function selectItem(category: MenuCategory, item: MenuItem) {
    const nextTemperature = getTemperatureOptions(menu, item)[0]?.id ?? menu.iceLevels[0]?.id ?? "cold";
    const nextSugar = getSweetnessOptions(menu, item)[0]?.id ?? menu.sugarLevels[0]?.id ?? "full";

    updateConfig(category.id, {
      itemId: item.id,
      sizeId: item.sizes[0]?.id ?? "",
      sugarLevelId: nextSugar,
      temperatureId: nextTemperature,
      selectedAddons: category.id === "popular-snacks" ? [] : configs[category.id].selectedAddons
    });
  }

  function addCategoryItemToCart(category: MenuCategory) {
    const config = configs[category.id];
    const item = category.items.find((entry) => entry.id === config.itemId) ?? category.items[0];

    if (!item) {
      return;
    }

    const size = item.sizes.find((entry) => entry.id === config.sizeId) ?? item.sizes[0];
    const sugarLevel = getSweetnessOptions(menu, item).find((entry) => entry.id === config.sugarLevelId) ?? menu.sugarLevels[0];
    const temperature = getTemperatureOptions(menu, item).find((entry) => entry.id === config.temperatureId) ?? menu.iceLevels[0];
    const addons = item.configurable === false ? [] : menu.addons.filter((addon) => config.selectedAddons.includes(addon.id));

    if (!size || !sugarLevel || !temperature) {
      return;
    }

    const nextItem = buildCartItem({
      item,
      size,
      addons,
      quantity: 1,
      sugarLevel,
      iceLevel: temperature,
      notes: ""
    });

    setCart((current) => [...current, nextItem]);
    setError(null);
  }

  function updateCartQuantity(cartId: string, delta: number) {
    setCart((current) =>
      current
        .map((item) => (item.id === cartId ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  async function submitOrder() {
    if (!cart.length) {
      setError(dictionary.errors.emptyCart);
      return;
    }

    if (!orderForm.customerName || !orderForm.phone) {
      setError(dictionary.errors.customerRequired);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customerName: orderForm.customerName,
          phone: orderForm.phone,
          pickupTime,
          note: orderForm.note,
          items: cart
        })
      });

      if (!response.ok) {
        throw new Error("Unable to create order");
      }

      const payload = (await response.json()) as { order: { id: number } };
      setCart([]);
      setOrderForm(defaultOrderForm);
      setConfigs(createDefaultConfigs(menu));
      router.push(`/order-success?id=${formatOrderId(payload.order.id)}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : dictionary.errors.orderFailed);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="menu-layout vertical-layout">
      {menu.categories.map((category) => {
        const config = configs[category.id];
        const selectedItem = category.items.find((entry) => entry.id === config.itemId) ?? category.items[0];
        const sizeOptions = selectedItem?.sizes ?? [];
        const temperatureOptions = getTemperatureOptions(menu, selectedItem ?? null);
        const sweetnessOptions = getSweetnessOptions(menu, selectedItem ?? null);
        const selectedAddons = menu.addons.filter((addon) => config.selectedAddons.includes(addon.id));
        const preview = selectedItem
          ? buildCartItem({
              item: selectedItem,
              size: sizeOptions.find((entry) => entry.id === config.sizeId) ?? sizeOptions[0],
              addons: selectedItem.configurable === false ? [] : selectedAddons,
              quantity: 1,
              sugarLevel: sweetnessOptions.find((entry) => entry.id === config.sugarLevelId) ?? menu.sugarLevels[0],
              iceLevel: temperatureOptions.find((entry) => entry.id === config.temperatureId) ?? menu.iceLevels[0],
              notes: ""
            })
          : null;

        return (
          <div className="category-block playful-card" key={category.id}>
            <div className="category-heading stacked">
              <DualLabel label={category.name} as="h3" />
            </div>

            <div className="product-grid compact-grid five-col-grid">
              {category.items.map((item) => {
                const isActive = config.itemId === item.id;
                const featured = item.description?.en === "Hot Seller";
                const snackPrice = category.id === "popular-snacks" ? item.sizes[0]?.price ?? 0 : null;

                return (
                  <button
                    className={`product-card compact pastel-card${isActive ? " active" : ""}`}
                    key={item.id}
                    onClick={() => selectItem(category, item)}
                    type="button"
                  >
                    {featured ? <span className="featured-badge">★ Hot Seller / 热卖</span> : null}
                    <DualLabel label={item.name} as="h4" />
                    {snackPrice !== null ? <p className="snack-price">{formatCurrency(snackPrice)}</p> : null}
                  </button>
                );
              })}
            </div>

            {selectedItem?.configurable !== false ? (
              <div className="embedded-config">
                <SelectorRow
                  label={{ en: "Size", zh: "杯型" }}
                  options={sizeOptions}
                  value={config.sizeId}
                  onChange={(value) => updateConfig(category.id, { sizeId: value })}
                />
                {category.id === "bubble-tea" ? (
                  <SelectorRow
                    label={{ en: "Sweetness", zh: "甜度" }}
                    options={sweetnessOptions}
                    value={config.sugarLevelId}
                    onChange={(value) => updateConfig(category.id, { sugarLevelId: value })}
                  />
                ) : null}
                <SelectorRow
                  label={{ en: "Temperature", zh: "冷 / 热" }}
                  options={temperatureOptions}
                  value={config.temperatureId}
                  onChange={(value) => updateConfig(category.id, { temperatureId: value })}
                />
                <div className="addon-group">
                  <div className="label-row compact-label-row">
                    <DualLabel label={{ en: "Add-ons", zh: "加料" }} compact />
                  </div>
                  <div className="selector-grid five-up-grid">
                    {menu.addons.map((addon: AddonOption) => {
                      const selected = config.selectedAddons.includes(addon.id);
                      return (
                        <button
                          className={`selector-chip${selected ? " active" : ""}`}
                          key={addon.id}
                          onClick={() => toggleAddon(category.id, addon.id)}
                          type="button"
                        >
                          <TextPair label={addon.name} />
                          <span>{formatCurrency(addon.price)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="section-action-row">
              <div className="section-price">{preview ? formatCurrency(preview.totalPrice) : ""}</div>
              <button className="button-primary" onClick={() => addCategoryItemToCart(category)} type="button">
                Add to Cart / 加入购物车
              </button>
            </div>
          </div>
        );
      })}

      <div className="checkout-card playful-card bottom-checkout">
        <div className="checkout-header">
          <h2>Your Cart</h2>
          <strong>{formatCurrency(totals.total)}</strong>
        </div>

        <div className="cart-list">
          {cart.length ? (
            cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <div>
                  <DualLabel label={item.name} as="h4" />
                  <p>{getCartDetail(item)}</p>
                  {item.addons.length ? <p>{item.addons.map((addon) => `${addon.name.en} / ${addon.name.zh}`).join(" · ")}</p> : null}
                </div>
                <div className="cart-side">
                  <strong>{formatCurrency(item.totalPrice * item.quantity)}</strong>
                  <div className="quantity-row">
                    <button onClick={() => updateCartQuantity(item.id, -1)} type="button">-</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateCartQuantity(item.id, 1)} type="button">+</button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">Your cart is empty / 购物车还是空的</div>
          )}
        </div>

        <div className="totals-list">
          <div>
            <span>Subtotal / 小计</span>
            <strong>{formatCurrency(totals.subtotal)}</strong>
          </div>
          {totals.comboDiscount > 0 ? (
            <div>
              <span>Rougamo + Drink Combo Discount / 肉夹馍+饮品套餐折扣</span>
              <strong>-{formatCurrency(totals.comboDiscount)}</strong>
            </div>
          ) : null}
          <div>
            <span>Tax / 税</span>
            <strong>{formatCurrency(totals.tax)}</strong>
          </div>
          <div>
            <span>Total / 合计</span>
            <strong>{formatCurrency(totals.total)}</strong>
          </div>
        </div>

        <div className="order-form">
          <label>
            <DualLabel label={{ en: "Name", zh: "姓名" }} compact />
            <input onChange={(event) => setOrderForm((current) => ({ ...current, customerName: event.target.value }))} value={orderForm.customerName} />
          </label>
          <label>
            <DualLabel label={{ en: "Phone", zh: "电话" }} compact />
            <input onChange={(event) => setOrderForm((current) => ({ ...current, phone: event.target.value }))} value={orderForm.phone} />
          </label>
          <label>
            <DualLabel label={{ en: "Pickup Time (11AM-7PM)", zh: "取餐时间（11点到7点）" }} compact />
            <select onChange={(event) => setOrderForm((current) => ({ ...current, pickupTimeId: event.target.value }))} value={orderForm.pickupTimeId}>
              {menu.pickupTimes.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label.en} / {option.label.zh}
                </option>
              ))}
            </select>
          </label>
          <label>
            <DualLabel label={{ en: "Order Note", zh: "订单备注" }} compact />
            <textarea onChange={(event) => setOrderForm((current) => ({ ...current, note: event.target.value }))} rows={3} value={orderForm.note} />
          </label>
        </div>

        {error ? <p className="error-text">{error}</p> : null}

        <button className="button-primary" disabled={submitting} onClick={submitOrder} type="button">
          {submitting ? "Processing / 处理中" : "Place Order / 提交订单"}
        </button>
      </div>
    </section>
  );
}

function createDefaultConfigs(menu: MenuData): Record<string, CategoryConfig> {
  return Object.fromEntries(
    menu.categories.map((category) => {
      const firstItem = category.items[0];
      const temperatureOptions = getTemperatureOptions(menu, firstItem ?? null);
      const sweetnessOptions = getSweetnessOptions(menu, firstItem ?? null);

      return [
        category.id,
        {
          itemId: firstItem?.id ?? "",
          sizeId: firstItem?.sizes[0]?.id ?? "",
          sugarLevelId: sweetnessOptions[0]?.id ?? menu.sugarLevels[0]?.id ?? "full",
          temperatureId: temperatureOptions[0]?.id ?? menu.iceLevels[0]?.id ?? "cold",
          selectedAddons: []
        }
      ];
    })
  );
}

function getSweetnessOptions(menu: MenuData, item: MenuItem | null) {
  if (item?.categoryId === "bubble-tea") {
    return menu.sugarLevels;
  }

  return [];
}

function getTemperatureOptions(menu: MenuData, item: MenuItem | null) {
  if (item?.categoryId === "slushy") {
    return menu.iceLevels.filter((option) => option.id === "cold");
  }

  return menu.iceLevels;
}

function getCartDetail(item: CartItem) {
  if (item.menuItemId === "pork-rougamo" || item.menuItemId === "beef-rougamo" || item.menuItemId === "pot-stickers") {
    return `${item.size.label.en} / ${item.size.label.zh}`;
  }

  if (item.menuItemId.includes("slushy")) {
    return `${item.size.label.en} / ${item.size.label.zh} · ${item.iceLevel.label.en} / ${item.iceLevel.label.zh}`;
  }

  return `${item.size.label.en} / ${item.size.label.zh} · ${item.sugarLevel.label.en} / ${item.sugarLevel.label.zh} · ${item.iceLevel.label.en} / ${item.iceLevel.label.zh}`;
}

function SelectorRow({
  label,
  options,
  value,
  onChange
}: {
  label: LocaleLabel;
  options: Array<SizeOption | ChoiceOption>;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="selector-row">
      <div className="label-row compact-label-row">
        <DualLabel label={label} compact />
      </div>
      <div className="selector-grid five-up-grid">
        {options.map((option) => (
          <button className={`selector-chip${option.id === value ? " active" : ""}`} key={option.id} onClick={() => onChange(option.id)} type="button">
            <TextPair label={option.label} />
            {"price" in option ? <span>{formatCurrency(option.price)}</span> : null}
          </button>
        ))}
      </div>
    </div>
  );
}

function DualLabel({
  label,
  as,
  className,
  compact = false
}: {
  label: LocaleLabel;
  as?: "h3" | "h4";
  className?: string;
  compact?: boolean;
}) {
  const Tag = as ?? "div";

  return (
    <Tag className={`dual-label${compact ? " compact" : ""}${className ? ` ${className}` : ""}`}>
      <span className="line-en">{label.en}</span>
      <span className="line-zh">{label.zh}</span>
    </Tag>
  );
}

function TextPair({ label }: { label: LocaleLabel }) {
  return (
    <span className="dual-inline">
      <span>{label.en}</span>
      <span>{label.zh}</span>
    </span>
  );
}
