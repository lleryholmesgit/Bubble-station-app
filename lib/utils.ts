export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

export function formatOrderId(id: string | number) {
  return `BST-${String(id).padStart(4, "0")}`;
}

export function formatDateTime(isoValue: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(isoValue));
}
