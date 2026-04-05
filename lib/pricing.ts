import type { AddonOption, CartItem, ChoiceOption, MenuItem, SizeOption } from "@/lib/types";

export function buildCartItem({
  item,
  size,
  addons,
  quantity,
  sugarLevel,
  iceLevel,
  notes
}: {
  item: MenuItem;
  size: SizeOption;
  addons: AddonOption[];
  quantity: number;
  sugarLevel: ChoiceOption;
  iceLevel: ChoiceOption;
  notes: string;
}): CartItem {
  const addonTotal = addons.reduce((sum, addon) => sum + addon.price, 0);
  const unitPrice = size.price + addonTotal;

  return {
    id: crypto.randomUUID(),
    menuItemId: item.id,
    name: item.name,
    size,
    addons,
    sugarLevel,
    iceLevel,
    notes,
    quantity,
    unitPrice,
    totalPrice: unitPrice
  };
}

export function calculateCartSubtotal(items: CartItem[]) {
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice * item.quantity, 0);
  const comboDiscount = calculateComboDiscount(items);
  const discountedSubtotal = Math.max(0, subtotal - comboDiscount);
  const tax = roundCurrency(discountedSubtotal * 0.07);
  const total = roundCurrency(discountedSubtotal + tax);

  return {
    subtotal: roundCurrency(subtotal),
    comboDiscount,
    discountedSubtotal: roundCurrency(discountedSubtotal),
    tax,
    total
  };
}

function calculateComboDiscount(items: CartItem[]) {
  const rougamoCount = items.reduce((count, item) => {
    return item.menuItemId === "pork-rougamo" || item.menuItemId === "beef-rougamo"
      ? count + item.quantity
      : count;
  }, 0);

  const drinkCount = items.reduce((count, item) => {
    return item.menuItemId.includes("slushy") || item.menuItemId.includes("milk-tea") || item.menuItemId === "original" || item.menuItemId === "cappuccino" || item.menuItemId === "chai-tea" || item.menuItemId === "thai-tea"
      ? count + item.quantity
      : count;
  }, 0);

  return roundCurrency(Math.min(rougamoCount, drinkCount) * 1.5);
}

function roundCurrency(value: number) {
  return Math.round(value * 100) / 100;
}