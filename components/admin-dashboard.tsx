"use client";

import { useMemo, useState } from "react";
import type { LocaleLabel, OrderRecord, OrderStatus } from "@/lib/types";
import { formatCurrency, formatDateTime, formatOrderId } from "@/lib/utils";

const statuses: OrderStatus[] = ["new", "completed"];
const statusLabels: Record<OrderStatus, LocaleLabel> = {
  new: { en: "New", zh: "新订单" },
  completed: { en: "Completed", zh: "已完成" }
};

export function AdminDashboard({ initialOrders }: { initialOrders: OrderRecord[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") {
      return orders;
    }

    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  async function changeStatus(orderId: string, status: OrderStatus) {
    setUpdatingId(orderId);

    try {
      const response = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        throw new Error("Unable to update order");
      }

      const payload = (await response.json()) as { order: OrderRecord };
      setOrders((current) => current.map((order) => (order.id === payload.order.id ? payload.order : order)));
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="admin-grid">
      <div className="stats-card">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>{orders.length} orders</h2>
        </div>
        <div className="status-tabs">
          <button className={statusFilter === "all" ? "active" : ""} onClick={() => setStatusFilter("all")} type="button">
            All / 全部
          </button>
          {statuses.map((status) => (
            <button className={statusFilter === status ? "active" : ""} key={status} onClick={() => setStatusFilter(status)} type="button">
              {statusLabels[status].en} / {statusLabels[status].zh}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-orders">
        {filteredOrders.length ? (
          filteredOrders.map((order) => (
            <article className="admin-order-card" key={order.id}>
              <div className="admin-order-header">
                <div>
                  <p className="order-id">{formatOrderId(order.id)}</p>
                  <h3>{order.customerName}</h3>
                  <p>
                    {order.phone} · {order.pickupTime.label.en} / {order.pickupTime.label.zh}
                  </p>
                </div>
                <div className={`status-pill status-${order.status}`}>
                  {statusLabels[order.status].en} / {statusLabels[order.status].zh}
                </div>
              </div>

              <div className="order-meta">
                <span>{formatDateTime(order.createdAt)}</span>
                <span>{formatCurrency(order.total)}</span>
              </div>

              <div className="order-lines">
                {order.items.map((item) => (
                  <div className="order-line" key={item.id}>
                    <span>
                      {item.quantity}x {item.name.en} / {item.name.zh}
                    </span>
                    <span>{formatCurrency(item.totalPrice * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {order.note ? <p className="order-note">Note / 备注: {order.note}</p> : null}

              <div className="status-actions">
                {statuses.map((status) => (
                  <button
                    className={order.status === status ? "active" : ""}
                    disabled={updatingId === order.id}
                    key={status}
                    onClick={() => changeStatus(order.id, status)}
                    type="button"
                  >
                    {statusLabels[status].en} / {statusLabels[status].zh}
                  </button>
                ))}
              </div>
            </article>
          ))
        ) : (
          <div className="empty-state">No orders for this filter / 这个筛选下没有订单</div>
        )}
      </div>
    </section>
  );
}
