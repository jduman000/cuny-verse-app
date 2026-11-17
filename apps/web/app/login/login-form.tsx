"use client";

import { useRef, useState, type FormEvent } from "react";
import { CODE_LENGTH_CLIENT, messageForAuthError } from "./auth-messages";
import { isCunyEmail, normalizeEmail } from "@project/auth/email-domain";
import { authClient } from "../../lib/auth-client";

type Step = { name: "email" } | { name: "code"; email: string };

const inputClassName =
  "mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:bg-slate-100";
const primaryButtonClassName =
  "w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400";
const linkButtonClassName =
  "rounded text-sm font-semibold text-blue-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 disabled:text-slate-400";

export default function LoginForm() {
  const [step, setStep] = useState<Step>({ name: "email" });
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const codeInput = useRef<HTMLInputElement>(null);

  async function requestCode(target: string): Promise<boolean> {
    const { error } = await authClient.emailOtp.sendVerificationOtp({ email: target, type: "sign-in" });
    if (error) {
      setError(messageForAuthError(error));
      return false;
    }
    return true;
  }

  async function onSubmitEmail(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const target = normalizeEmail(email);
    // Early feedback only; the server enforces the same rule.
    if (!isCunyEmail(target)) {
      setError("Use your @login.cuny.edu email address.");
      return;
    }
    setPending(true);
    const ok = await requestCode(target);
    setPending(false);
    if (ok) {
      setCode("");
      setStep({ name: "code", email: target });
      requestAnimationFrame(() => codeInput.current?.focus());
    }
  }

  async function onSubmitCode(event: FormEvent) {
    event.preventDefault();
    if (step.name !== "code") return;
    setError(null);
    setNotice(null);
    setPending(true);
    const { error } = await authClient.signIn.emailOtp({ email: step.email, otp: code.trim() });
    if (error) {
      setPending(false);
      setError(messageForAuthError(error));
      return;
    }
    // Full navigation so server components see the new session cookie.
    window.location.assign("/");
  }

  async function onResend() {
    if (step.name !== "code") return;
    setError(null);
    setNotice(null);
    setPending(true);
    const ok = await requestCode(step.email);
    setPending(false);
    if (ok) {
      setCode("");
      setNotice("We sent a new code. Earlier codes no longer work.");
    }
  }

  function onChangeEmail() {
    setStep({ name: "email" });
    setCode("");
    setError(null);
    setNotice(null);
  }

  const messages = (
    <>
      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm text-blue-900">
          {notice}
        </p>
      )}
    </>
  );

  if (step.name === "email") {
    return (
      <form onSubmit={onSubmitEmail} noValidate className="mt-6 space-y-5">
        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-slate-800">
            CUNY Login email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="firstname.lastname12@login.cuny.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={pending}
            aria-describedby="email-hint"
            required
            className={inputClassName}
          />
          <p id="email-hint" className="mt-2 text-xs text-slate-600">
            Only @login.cuny.edu addresses can sign in.
          </p>
        </div>
        {messages}
        <button type="submit" disabled={pending || !email.trim()} className={primaryButtonClassName}>
          {pending ? "Sending code…" : "Send code"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={onSubmitCode} noValidate className="mt-6 space-y-5">
      <p className="text-sm text-slate-700">
        We sent a {CODE_LENGTH_CLIENT}-digit code to <strong className="break-all">{step.email}</strong>.
        It expires in 10 minutes.
      </p>
      <div>
        <label htmlFor="code" className="block text-sm font-semibold text-slate-800">
          Code
        </label>
        <input
          ref={codeInput}
          id="code"
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={CODE_LENGTH_CLIENT}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          disabled={pending}
          required
          className={`${inputClassName} tracking-[0.4em]`}
        />
      </div>
      {messages}
      <button type="submit" disabled={pending || code.length !== CODE_LENGTH_CLIENT} className={primaryButtonClassName}>
        {pending ? "Checking…" : "Verify and continue"}
      </button>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <button type="button" onClick={onResend} disabled={pending} className={linkButtonClassName}>
          Send a new code
        </button>
        <button type="button" onClick={onChangeEmail} disabled={pending} className={linkButtonClassName}>
          Use a different email
        </button>
      </div>
    </form>
  );
}
