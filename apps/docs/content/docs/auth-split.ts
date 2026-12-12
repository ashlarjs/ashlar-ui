import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "The sign-in screen of an app, with a brand panel that shows the product",
    "Sign up, password reset and a two-step code on the same screen, without building four forms",
  ],
  whenNotToUse: [
    "Sign-in inside a dialog or a narrow column: compose `Field`, `PasswordInput` and `Button` directly",
    "A hosted identity page you don't control",
  ],
  accessibility: [
    "One `h1` names the current view and changes with it; the form section is labelled by it",
    "Errors and notices are `Alert`s that screen readers announce; a too-short password marks the field invalid and links the message",
    "The code view uses `InputOTP`, so paste and the platform's one-time-code autofill fill every slot",
    "The preview chart is keyboard reachable; the stat card over it is decorative, hidden from assistive tech and lets the pointer through",
    "Light rays and the live tape stop under reduced motion; the tape also pauses while the tab is hidden",
  ],
  usage: {
    imports: 'import { AuthSplit } from "@/components/ui/auth-split"',
    code: `<AuthSplit
  brand={<><Logo /> Meridian</>}
  onSignIn={async ({ email, password }) => {
    const res = await api.login(email, password);
    if (res.needsCode) return "verify";
  }}
  onVerify={(code, { email, password }) => api.login(email, password, code)}
  onResetPassword={(email) => api.sendReset(email)}
/>`,
  },
  composition:
    "AuthSplit\n├── AuthSplitBrandPanel (LightRays, headline, Badges)\n│   └── AuthSplitPreview (CandlestickChart, StatCard)\n└── form views: sign-in · sign-up · forgot · verify",
  examples: [],
  notes: [
    {
      title: "Handlers",
      body: 'Each handler may be async. Throw an `Error` to show its message in the form; return `"verify"` from `onSignIn` or `onSignUp` to move to the code view. Leave `onSignUp` or `onResetPassword` out and the screen explains how to get an account or a reset instead.',
    },
    {
      title: "URLs",
      body: "Views switch in place. To make `/login`, `/signup` and `/forgot-password` linkable, pass `view` from your router and update it in `onViewChange`.",
    },
    {
      title: "Your own preview",
      body: "`preview` replaces the candlestick tape with any element: a screenshot, a chart of your product, or `AuthSplitPreview` with your own data after you edit the file.",
    },
  ],
  api: [
    {
      name: "AuthSplit",
      props: [
        { name: "brand", type: "JSX.Element", description: "Logo and product name." },
        { name: "headline", type: "string", description: "Brand panel heading." },
        { name: "description", type: "string", description: "One sentence under the heading." },
        { name: "highlights", type: "string[]", description: "Short selling points shown as badges." },
        { name: "preview", type: "JSX.Element", description: "Visual under the heading. Default: `AuthSplitPreview`." },
        { name: "footnote", type: "string", description: 'Brand panel footer line; `""` hides it.' },
        { name: "view", type: '"sign-in" | "sign-up" | "forgot" | "verify"', description: "Controlled view." },
        { name: "defaultView", type: "AuthView", default: '"sign-in"', description: "Initial view when uncontrolled." },
        { name: "onViewChange", type: "(view: AuthView) => void", description: "Called when a link or a handler switches the view." },
        { name: "onSignIn", type: '(credentials) => Promise<void | "verify">', description: 'Signs in; return "verify" to ask for a code.' },
        { name: "onSignUp", type: '(credentials) => Promise<void | "verify">', description: "Creates the account. Omit to hide sign-up." },
        { name: "signUpClosedText", type: "string", description: "Shown instead of the sign-up link when `onSignUp` is omitted." },
        { name: "onResetPassword", type: "(email: string) => Promise<void>", description: "Sends the reset email. Omit to show `resetHelpText`." },
        { name: "resetHelpText", type: "string", description: "Explains how to reset when there is no email reset." },
        { name: "onVerify", type: "(code: string, credentials) => Promise<void>", description: "Checks the 6-digit code." },
        { name: "lostDeviceText", type: "string", description: "Help for a lost authenticator, behind a link on the code view." },
        { name: "providers", type: "{ id, label, icon? }[]", description: "Single sign-on buttons above the email form." },
        { name: "onProvider", type: "(id: string) => Promise<void>", description: "Starts a provider sign-in." },
        { name: "minPasswordLength", type: "number", default: "8", description: "Sign-up rule, checked before `onSignUp` runs." },
      ],
    },
  ],
} satisfies ComponentDoc;
