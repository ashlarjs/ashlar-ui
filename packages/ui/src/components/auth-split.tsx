import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, Match, onSettled, Show, Switch, untrack } from "solid-js";
import { cn } from "../lib/utils";
import { Alert, AlertContent, AlertDescription, AlertIcon } from "./alert";
import { Badge } from "./badge";
import { Button } from "./button";
import { Candlestick, CandlestickChart, ChartTooltip, Grid, YAxis } from "./charts/candlestick-chart";
import { Field, FieldDescription, FieldError, FieldLabel, FieldLabelRow } from "./field";
import { Input } from "./input";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "./input-otp";
import { LightRays } from "./light-rays";
import { PasswordInput } from "./password-input";
import { Separator } from "./separator";
import { StatCard, StatCardDelta, StatCardFooter, StatCardHeader, StatCardHint, StatCardLabel, StatCardSparkline, StatCardValue } from "./stat-card";

/*
 * A split sign-in screen: a brand panel with a live product preview beside the form, and every view
 * the form needs (sign in, sign up, reset password, two-step code) in one file you own.
 *
 *   <AuthSplit
 *     brand={<><Logo /> Meridian</>}
 *     onSignIn={async ({ email, password }) => { const r = await api.login(email, password); if (r.totp) return "verify"; }}
 *     onVerify={async (code) => api.verify(code)}
 *   />
 *
 * Handlers throw an Error to show its message. `onSignIn` returns "verify" to ask for a two-step code.
 * Fits its container: the brand panel shows from the container's 4xl width up. Give the parent a width
 * (a page, a grid cell, `w-full` in a block): the root is a size container, so it doesn't grow to its content.
 */

export type AuthView = "sign-in" | "sign-up" | "forgot" | "verify";
export type AuthCredentials = { email: string; password: string };
export type AuthProvider = { id: string; label: string; icon?: JSX.Element };

export interface AuthSplitProps {
  /** Logo and product name, top of the brand panel and above the form on narrow screens. */
  brand?: JSX.Element;
  headline?: string;
  description?: string;
  /** Short selling points under the headline. */
  highlights?: string[];
  /** The visual under the headline. Default: a live candlestick tape with a stat card. */
  preview?: JSX.Element;
  /** Footer line of the brand panel. */
  footnote?: string;

  view?: AuthView;
  defaultView?: AuthView;
  /** Mirror it into the URL (`/login`, `/signup`) to make each view linkable. */
  onViewChange?: (view: AuthView) => void;

  /** Return "verify" to continue with a two-step code. */
  onSignIn?: (credentials: AuthCredentials) => Promise<void | "verify"> | void | "verify";
  /** Omit to hide sign-up; `signUpClosedText` explains why instead. */
  onSignUp?: (credentials: AuthCredentials) => Promise<void | "verify"> | void | "verify";
  signUpClosedText?: string;
  /** Send the reset email. Omit to show `resetHelpText` instead of a form. */
  onResetPassword?: (email: string) => Promise<void> | void;
  resetHelpText?: string;
  onVerify?: (code: string, credentials: AuthCredentials) => Promise<void> | void;
  /** Help for a lost authenticator, shown on the code view. */
  lostDeviceText?: string;

  providers?: AuthProvider[];
  onProvider?: (id: string) => Promise<void> | void;
  minPasswordLength?: number;
  class?: string;
}

const TITLES: Record<AuthView, { title: string; sub: string }> = {
  "sign-in": { title: "Sign in", sub: "Welcome back to your desk." },
  "sign-up": { title: "Create your account", sub: "Start free. No card needed." },
  forgot: { title: "Reset your password", sub: "We'll email you a link to choose a new one." },
  verify: { title: "Two-step verification", sub: "Enter the 6-digit code from your authenticator app." },
};

const message = (err: unknown, fallback: string) => (err instanceof Error && err.message ? err.message : fallback);

export function AuthSplit(props: AuthSplitProps) {
  const [inner, setInner] = createSignal<AuthView>(untrack(() => props.defaultView ?? "sign-in"));
  const view = () => props.view ?? inner();
  const [email, setEmail] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [code, setCode] = createSignal("");
  const [error, setError] = createSignal("");
  const [notice, setNotice] = createSignal("");
  const [showRules, setShowRules] = createSignal(false);
  const [lostDevice, setLostDevice] = createSignal(false);
  const [busy, setBusy] = createSignal(false);

  const minPassword = () => props.minPasswordLength ?? 8;
  const tooShort = () => view() === "sign-up" && password().length < minPassword();
  const creds = () => ({ email: email().trim(), password: password() });

  function go(next: AuthView) {
    setError("");
    setShowRules(false);
    setLostDevice(false);
    if (next !== "sign-in") setNotice("");
    if (next === "verify") setCode("");
    setInner(next);
    props.onViewChange?.(next);
  }

  async function run(task: () => Promise<unknown> | unknown, fallback: string) {
    setError("");
    setBusy(true);
    try {
      return await task();
    } catch (err) {
      setError(message(err, fallback));
    } finally {
      setBusy(false);
    }
  }

  async function submitCredentials(e: SubmitEvent) {
    e.preventDefault();
    setNotice("");
    if (tooShort()) return setShowRules(true);
    const handler = view() === "sign-up" ? props.onSignUp : props.onSignIn;
    const result = await run(() => handler?.(creds()), view() === "sign-up" ? "Could not create the account" : "Could not sign in");
    if (result === "verify") go("verify");
  }

  async function submitCode(e?: SubmitEvent) {
    e?.preventDefault();
    if (busy()) return;
    if (code().length < 6) return setError("Enter all 6 digits.");
    const ok = await run(async () => {
      await props.onVerify?.(code(), creds());
      return true;
    }, "That code didn't work. Codes change every 30 seconds; try the current one.");
    if (!ok) setCode("");
  }

  async function submitReset(e: SubmitEvent) {
    e.preventDefault();
    const ok = await run(async () => {
      await props.onResetPassword?.(email().trim());
      return true;
    }, "Could not send the reset link");
    if (ok) setNotice(`If ${email().trim()} has an account, a reset link is on its way.`);
  }

  /** Switches the view in place; pass `view` and `onViewChange` to tie views to URLs. */
  const NavLink = (p: { to: AuthView; children: JSX.Element; class?: string }) => (
    <button type="button" class={cn("font-medium text-foreground underline underline-offset-4 hover:text-primary-text", p.class)} onClick={() => go(p.to)}>
      {p.children}
    </button>
  );

  const Status = () => (
    <>
      <Show when={notice()}>
        <Alert variant="info" size="sm">
          <AlertIcon />
          <AlertContent>
            <AlertDescription>{notice()}</AlertDescription>
          </AlertContent>
        </Alert>
      </Show>
      <Show when={error()}>
        <Alert variant="destructive" size="sm">
          <AlertIcon />
          <AlertContent>
            <AlertDescription>{error()}</AlertDescription>
          </AlertContent>
        </Alert>
      </Show>
    </>
  );

  return (
    <div data-slot="auth-split" class={cn("@container min-h-full w-full bg-background", props.class)}>
      <div class="grid min-h-full @4xl:grid-cols-[1.1fr_minmax(0,1fr)] @4xl:p-2">
        <AuthSplitBrandPanel
          brand={props.brand}
          headline={props.headline}
          description={props.description}
          highlights={props.highlights}
          preview={props.preview}
          footnote={props.footnote}
        />

        <main data-slot="auth-split-main" class="flex flex-col items-center justify-center px-4 py-10 @md:px-8">
          <Show when={props.brand}>
            <div class="mb-7 flex items-center gap-2.5 text-ui-lg font-semibold @4xl:hidden">{props.brand}</div>
          </Show>
          <section class="flex w-full max-w-[24rem] flex-col gap-5" aria-labelledby="auth-split-title">
            <div class="text-center">
              <h1 id="auth-split-title" class="text-xl font-semibold tracking-tight">
                {TITLES[view()].title}
              </h1>
              <p class="mt-1 text-ui text-muted-foreground">
                {view() === "verify" && email() ? `Enter the 6-digit code for ${email().trim()}.` : TITLES[view()].sub}
              </p>
            </div>

            <Switch>
              <Match when={view() === "verify"}>
                <form onSubmit={submitCode} class="flex flex-col gap-4" novalidate>
                  <Field invalid={Boolean(error())} class="items-center">
                    <InputOTP
                      maxLength={6}
                      pattern="[0-9]*"
                      name="code"
                      aria-label="Authenticator code"
                      autofocus
                      size="lg"
                      value={code()}
                      invalid={Boolean(error())}
                      disabled={busy()}
                      onChange={(v) => {
                        setCode(v);
                        if (error()) setError("");
                      }}
                      onComplete={() => void submitCode()}
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                      </InputOTPGroup>
                      <InputOTPSeparator />
                      <InputOTPGroup>
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                    <FieldError class="text-center">{error()}</FieldError>
                  </Field>
                  <Button type="submit" size="lg" class="w-full" disabled={busy()}>
                    {busy() ? "Verifying…" : "Verify and sign in"}
                  </Button>
                  <Show when={lostDevice() && props.lostDeviceText}>
                    <Alert size="sm">
                      <AlertIcon />
                      <AlertContent>
                        <AlertDescription>{props.lostDeviceText}</AlertDescription>
                      </AlertContent>
                    </Alert>
                  </Show>
                  <p class="text-center text-ui-sm text-muted-foreground">
                    <Show when={props.lostDeviceText && !lostDevice()}>
                      <button type="button" class="font-medium text-foreground underline underline-offset-4" onClick={() => setLostDevice(true)}>
                        Lost your authenticator?
                      </button>
                      {" · "}
                    </Show>
                    <NavLink to="sign-in">Back to sign in</NavLink>
                  </p>
                </form>
              </Match>

              <Match when={view() === "forgot"}>
                <Show
                  when={props.onResetPassword}
                  fallback={
                    <>
                      <Alert size="sm">
                        <AlertIcon />
                        <AlertContent>
                          <AlertDescription>{props.resetHelpText ?? "Ask your workspace owner to reset your password."}</AlertDescription>
                        </AlertContent>
                      </Alert>
                      <p class="text-center text-ui-sm text-muted-foreground">
                        <NavLink to="sign-in">Back to sign in</NavLink>
                      </p>
                    </>
                  }
                >
                  <form onSubmit={submitReset} class="flex flex-col gap-4">
                    <Field size="lg" required>
                      <FieldLabel>Email</FieldLabel>
                      <Input type="email" autocomplete="email" placeholder="you@company.com" value={email()} onInput={(e) => setEmail(e.currentTarget.value)} />
                    </Field>
                    <Status />
                    <Button type="submit" size="lg" class="w-full" disabled={busy()}>
                      {busy() ? "Sending…" : "Send reset link"}
                    </Button>
                    <p class="text-center text-ui-sm text-muted-foreground">
                      Remembered it? <NavLink to="sign-in">Back to sign in</NavLink>
                    </p>
                  </form>
                </Show>
              </Match>

              <Match when={view() === "sign-in" || view() === "sign-up"}>
                <form onSubmit={submitCredentials} class="flex flex-col gap-4">
                  <Show when={props.providers?.length}>
                    <div class="grid auto-cols-fr grid-flow-col gap-2.5">
                      <For each={props.providers}>
                        {(p) => (
                          <Button type="button" variant="secondary" size="lg" disabled={busy()} onClick={() => void run(() => props.onProvider?.(p.id), `Could not continue with ${p.label}`)}>
                            {p.icon}
                            {p.label}
                          </Button>
                        )}
                      </For>
                    </div>
                    <div class="flex items-center gap-2.5">
                      <Separator class="flex-1" />
                      <span class="text-ui-xs text-muted-foreground">or continue with email</span>
                      <Separator class="flex-1" />
                    </div>
                  </Show>

                  <Field size="lg" required>
                    <FieldLabel>Email</FieldLabel>
                    <Input type="email" autocomplete="email" placeholder="you@company.com" value={email()} onInput={(e) => setEmail(e.currentTarget.value)} />
                  </Field>
                  <Field size="lg" required invalid={showRules() && tooShort()}>
                    <FieldLabelRow>
                      <FieldLabel>Password</FieldLabel>
                      <Show when={view() === "sign-in"}>
                        <button type="button" class="text-ui-sm font-medium text-muted-foreground hover:text-foreground hover:underline" onClick={() => go("forgot")}>
                          Forgot password?
                        </button>
                      </Show>
                    </FieldLabelRow>
                    <PasswordInput
                      autocomplete={view() === "sign-up" ? "new-password" : "current-password"}
                      placeholder={view() === "sign-up" ? `At least ${minPassword()} characters` : "Your password"}
                      value={password()}
                      onInput={(e) => setPassword(e.currentTarget.value)}
                      onBlur={() => {
                        if (view() === "sign-up" && password()) setShowRules(true);
                      }}
                    />
                    <Show when={view() === "sign-up"}>
                      <Show when={showRules() && tooShort()} fallback={<FieldDescription>At least {minPassword()} characters. A passphrase works well.</FieldDescription>}>
                        <FieldError>
                          Use at least {minPassword()} characters ({minPassword() - password().length} more).
                        </FieldError>
                      </Show>
                    </Show>
                  </Field>

                  <Status />

                  <Button type="submit" size="lg" class="w-full" disabled={busy()}>
                    {busy() ? "Please wait…" : view() === "sign-up" ? "Create account" : "Sign in"}
                  </Button>

                  <p class="text-center text-ui-sm text-muted-foreground">
                    <Show
                      when={view() === "sign-up"}
                      fallback={
                        <Show when={props.onSignUp} fallback={props.signUpClosedText ?? "New here? Ask your workspace owner for an account."}>
                          New here? <NavLink to="sign-up">Create account</NavLink>
                        </Show>
                      }
                    >
                      Already have an account? <NavLink to="sign-in">Sign in</NavLink>
                    </Show>
                  </p>
                </form>
              </Match>
            </Switch>
          </section>
        </main>
      </div>
    </div>
  );
}

/** The brand side: headline, highlights and a preview, over a light-ray field. Hidden below the container's 4xl width. */
export function AuthSplitBrandPanel(props: Pick<AuthSplitProps, "brand" | "headline" | "description" | "highlights" | "preview" | "footnote">) {
  return (
    <aside data-slot="auth-split-brand" class="relative isolate hidden min-h-[36rem] flex-col overflow-hidden frame-2xl bg-card shadow-raised @4xl:flex">
      <LightRays preset="aurora" class="absolute inset-x-0 top-0 -z-10 h-3/4 [mask-image:linear-gradient(to_bottom,black_40%,transparent)]" />
      <div class="flex flex-col gap-[clamp(2rem,6vh,4rem)] p-10">
        <Show when={props.brand}>
          <div class="flex items-center gap-2.5 text-ui-lg font-semibold">{props.brand}</div>
        </Show>
        <div class="flex max-w-lg flex-col gap-3">
          <h2 class="text-4xl font-semibold tracking-tight text-balance">{props.headline ?? "Every trade, measured."}</h2>
          <p class="text-ui-lg leading-relaxed text-pretty text-muted-foreground">
            {props.description ?? "Log executions, review the day in seconds and see which setups actually pay."}
          </p>
          <ul class="mt-2 flex flex-wrap gap-2">
            <For each={props.highlights ?? ["Drawdown guard", "P&L calendar", "Journal notes"]}>
              {(item) => (
                <li>
                  <Badge variant="outline">{item}</Badge>
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
      <div class="relative min-h-0 flex-1">{props.preview ?? <AuthSplitPreview />}</div>
      <Show when={props.footnote !== ""}>
        <p class="p-10 pt-4 text-ui-sm text-muted-foreground">{props.footnote ?? "Encrypted sync · Cancel anytime."}</p>
      </Show>
    </aside>
  );
}

type OHLC = { date: Date; open: number; high: number; low: number; close: number };

/** A seeded session so the server render and the first client render draw the same tape. */
function seedTape(count = 56): OHLC[] {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
  const start = Date.UTC(2026, 11, 10, 14, 30);
  let price = 21_400;
  return Array.from({ length: count }, (_, i) => {
    const open = price;
    const close = open + (i < 20 ? 1 : i < 34 ? -5 : 6) + (rnd() - 0.5) * 22;
    price = close;
    return { date: new Date(start + i * 300_000), open, close, high: Math.max(open, close) + 2 + rnd() * 9, low: Math.min(open, close) - 2 - rnd() * 9 };
  });
}

const fmtPrice = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * The default preview: a candlestick tape that ticks once a second (hover for open, high, low and close)
 * with a stat card floating over its quiet side. Ticking pauses in a hidden tab and never starts under
 * reduced motion.
 */
export function AuthSplitPreview() {
  const [bars, setBars] = createSignal(seedTape());
  const trend = createMemo(() => bars().slice(-24).map((b) => b.close));
  let ticks = 0;

  onSettled(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setBars((prev) => {
        const last = prev[prev.length - 1]!;
        const mid = (Math.max(...prev.map((b) => b.high)) + Math.min(...prev.map((b) => b.low))) / 2;
        const close = last.close + (Math.random() - 0.5) * 14 + (mid - last.close) * 0.02;
        if (++ticks % 4 === 0) {
          const open = last.close;
          return [...prev.slice(1), { date: new Date(last.date.getTime() + 300_000), open, close, high: Math.max(open, close) + 2, low: Math.min(open, close) - 2 }];
        }
        return [...prev.slice(0, -1), { ...last, close, high: Math.max(last.high, close), low: Math.min(last.low, close) }];
      });
    }, 1000);
    return () => clearInterval(id);
  });

  return (
    <div data-slot="auth-split-preview" class="absolute inset-0">
      <div class="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_18%)]">
        <CandlestickChart data={bars()} aria-label="Sample session, five-minute candles" class="size-full" margin={{ top: 8, right: 56, bottom: 12, left: 0 }} formatValue={fmtPrice} animate={false}>
          <Grid />
          <Candlestick widthRatio={0.55} />
          <YAxis orientation="right" formatValue={(v) => Math.round(v).toLocaleString("en-US")} />
          <ChartTooltip
            showDots={false}
            title={(row) => (row.date as Date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" })}
            rows={(row) => [
              { label: "Open", value: fmtPrice(row.open as number) },
              { label: "High", value: fmtPrice(row.high as number) },
              { label: "Low", value: fmtPrice(row.low as number) },
              { label: "Close", value: fmtPrice(row.close as number) },
            ]}
          />
        </CandlestickChart>
      </div>
      {/* Decorative: the pointer passes through to the chart beneath. */}
      <div aria-hidden="true" inert class="pointer-events-none absolute top-0 left-10 w-64">
        <StatCard class="bg-card/80 backdrop-blur-md">
          <StatCardHeader>
            <StatCardLabel>Net P&amp;L · December</StatCardLabel>
            <StatCardDelta value={18.4} />
          </StatCardHeader>
          <StatCardValue tone="positive">+$12,480</StatCardValue>
          <StatCardFooter>
            <StatCardHint>62% win rate</StatCardHint>
            <StatCardSparkline values={trend()} />
          </StatCardFooter>
        </StatCard>
      </div>
    </div>
  );
}
