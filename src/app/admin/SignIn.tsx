"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { login } from "./actions";
function Enter() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} type="submit">
      {pending ? "Memeriksa…" : "Masuk"}
    </button>
  );
}
export default function SignIn({
  hasAccounts,
  account,
}: {
  hasAccounts: boolean;
  account: boolean;
}) {
  const [visible, show] = useState(false);
  return (
    <>
      {hasAccounts && (
        <div className="accessChoice">
          <a href="/admin" aria-current={!account ? "page" : undefined}>
            Pemilik
          </a>
          <a
            href="/admin?akses=akun"
            aria-current={account ? "page" : undefined}
          >
            Admin & editor
          </a>
        </div>
      )}
      <form action={login}>
        <input
          type="hidden"
          name="access"
          value={account ? "account" : "owner"}
        />
        {account && (
          <label>
            Nama pengguna
            <input
              name="username"
              autoComplete="username"
              required
              maxLength={32}
            />
          </label>
        )}
        <label htmlFor="loginKey">
          {account ? "Kata sandi" : "Kunci pengelola"}
        </label>
        <div className="loginField">
          <input
            id="loginKey"
            type={visible ? "text" : "password"}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            name="key"
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            aria-controls="loginKey"
            aria-pressed={visible}
            onClick={() => show(!visible)}
          >
            {visible ? "Sembunyikan" : "Lihat"}
          </button>
        </div>
        <Enter />
      </form>
    </>
  );
}
