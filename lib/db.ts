import fs from "node:fs";
import path from "node:path";
import { menuSeed } from "@/lib/menu-seed";
import { calculateCartSubtotal } from "@/lib/pricing";
import type { CreateOrderInput, MenuData, OrderRecord, OrderStatus } from "@/lib/types";

type PersistedDb = {
  menu: MenuData;
  orders: OrderRecord[];
  nextOrderId: number;
};

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "bubble-station.json");

export function getMenuData(): MenuData {
  return readDb().menu;
}

export function createOrder(input: CreateOrderInput) {
  const db = readDb();
  const totals = calculateCartSubtotal(input.items);
  const nextId = db.nextOrderId;

  const order: OrderRecord = {
    id: String(nextId),
    customerName: input.customerName,
    phone: input.phone,
    pickupTime: input.pickupTime,
    note: input.note,
    status: "new",
    subtotal: totals.subtotal,
    tax: totals.tax,
    total: totals.total,
    createdAt: new Date().toISOString(),
    items: input.items
  };

  db.orders.unshift(order);
  db.nextOrderId += 1;
  writeDb(db);

  return { id: nextId };
}

export function getOrders(): OrderRecord[] {
  return readDb().orders;
}

export function updateOrderStatus(id: string, status: OrderStatus) {
  const db = readDb();
  const order = db.orders.find((item) => item.id === id);

  if (!order) {
    return null;
  }

  order.status = status;
  writeDb(db);
  return order;
}

function readDb(): PersistedDb {
  ensureDb();
  const db = JSON.parse(fs.readFileSync(dbPath, "utf8")) as PersistedDb;
  let changed = false;

  const normalizedOrders = db.orders.map((order) => {
    const normalizedStatus = normalizeOrderStatus(order.status);
    if (normalizedStatus !== order.status) {
      changed = true;
      return { ...order, status: normalizedStatus };
    }

    return order;
  });

  if (changed) {
    db.orders = normalizedOrders;
    writeDb(db);
  }

  return { ...db, orders: normalizedOrders };
}

function writeDb(db: PersistedDb) {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
}

function ensureDb() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(dbPath)) {
    const initial: PersistedDb = {
      menu: menuSeed,
      orders: [],
      nextOrderId: 1
    };
    writeDb(initial);
  }
}

function normalizeOrderStatus(status: string): OrderStatus {
  return status === "new" ? "new" : "completed";
}
