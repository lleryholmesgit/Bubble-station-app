export type LocaleLabel = {
  en: string;
  zh: string;
};

export type ChoiceOption = {
  id: string;
  label: LocaleLabel;
};

export type SizeOption = ChoiceOption & {
  price: number;
};

export type AddonOption = {
  id: string;
  name: LocaleLabel;
  price: number;
};

export type MenuItem = {
  id: string;
  categoryId: string;
  name: LocaleLabel;
  description?: LocaleLabel;
  sizes: SizeOption[];
  configurable?: boolean;
};

export type MenuCategory = {
  id: string;
  name: LocaleLabel;
  description?: LocaleLabel;
  items: MenuItem[];
};

export type MenuData = {
  categories: MenuCategory[];
  addons: AddonOption[];
  sugarLevels: ChoiceOption[];
  iceLevels: ChoiceOption[];
  pickupTimes: ChoiceOption[];
};

export type CartItem = {
  id: string;
  menuItemId: string;
  name: LocaleLabel;
  size: SizeOption;
  addons: AddonOption[];
  sugarLevel: ChoiceOption;
  iceLevel: ChoiceOption;
  notes: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

export type OrderStatus = "new" | "completed";

export type OrderRecord = {
  id: string;
  customerName: string;
  phone: string;
  pickupTime: ChoiceOption;
  note: string;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  total: number;
  createdAt: string;
  items: CartItem[];
};

export type CreateOrderInput = {
  customerName: string;
  phone: string;
  pickupTime: ChoiceOption;
  note: string;
  items: CartItem[];
};
