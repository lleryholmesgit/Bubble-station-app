"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password })
      });

      if (!response.ok) {
        throw new Error("Invalid password / 密码错误");
      }

      router.push("/admin");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="admin-login-form" onSubmit={handleSubmit}>
      <label>
        <span>Password / 密码</span>
        <input
          onChange={(event) => setPassword(event.target.value)}
          placeholder="bubble123"
          type="password"
          value={password}
        />
      </label>
      {error ? <p className="error-text">{error}</p> : null}
      <button className="button-primary" disabled={submitting} type="submit">
        {submitting ? "Signing in / 登录中" : "Sign in / 登录后台"}
      </button>
    </form>
  );
}