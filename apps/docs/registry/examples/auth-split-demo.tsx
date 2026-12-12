import { AuthSplit } from "@ashlar-ui/ui/components/auth-split";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" class="size-4" fill="currentColor" aria-hidden="true">
    <path d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.24-.92 2.29-1.96 3v2.49h3.17c1.86-1.71 2.93-4.23 2.93-7.21 0-.43-.04-.85-.23-1.26Z" />
    <path opacity=".78" d="M12.17 21.5c2.65 0 4.88-.88 6.5-2.38l-3.17-2.49c-.88.59-2 .94-3.33.94-2.56 0-4.73-1.73-5.51-4.06H3.4v2.57a9.82 9.82 0 0 0 8.77 5.42Z" />
    <path opacity=".6" d="M6.66 13.51a5.9 5.9 0 0 1 0-3.78V7.16H3.4a9.83 9.83 0 0 0 0 8.92l3.26-2.57Z" />
    <path opacity=".88" d="M12.17 5.67c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 2.72 14.82 1.74 12.17 1.74A9.82 9.82 0 0 0 3.4 7.16l3.26 2.57c.78-2.33 2.95-4.06 5.51-4.06Z" />
  </svg>
);
const AppleIcon = () => (
  <svg viewBox="0 0 24 24" class="size-4" fill="currentColor" aria-hidden="true">
    <path d="M16.37 12.63c-.02-2.02 1.65-3 1.72-3.05-.94-1.37-2.4-1.56-2.92-1.58-1.24-.13-2.43.73-3.06.73-.64 0-1.61-.71-2.65-.69-1.36.02-2.62.79-3.32 2.01-1.42 2.46-.36 6.1 1.02 8.1.68.98 1.48 2.08 2.54 2.04 1.02-.04 1.41-.66 2.64-.66 1.23 0 1.58.66 2.66.64 1.1-.02 1.8-.99 2.47-1.97.78-1.14 1.1-2.24 1.12-2.3-.03-.01-2.19-.84-2.22-3.27ZM14.35 6.66c.56-.68.94-1.62.84-2.56-.81.03-1.79.54-2.37 1.22-.52.6-.97 1.56-.85 2.48.9.07 1.82-.46 2.38-1.14Z" />
  </svg>
);

/** Every view works: sign in with any email asks for a code; "000000" is the wrong code, anything else passes. */
export default function AuthSplitDemo() {
  return (
    <div class="h-[46rem] w-[72rem] max-w-full overflow-auto rounded-inner">
      <AuthSplit
        brand={
          <>
            <span class="grid size-7 place-items-center rounded-control bg-primary text-ui font-semibold text-primary-foreground">M</span>
            Meridian
          </>
        }
        providers={[
          { id: "google", label: "Google", icon: <GoogleIcon /> },
          { id: "apple", label: "Apple", icon: <AppleIcon /> },
        ]}
        onProvider={async () => {
          await wait(400);
          throw new Error("Providers aren't connected in this demo.");
        }}
        onSignIn={async () => {
          await wait(500);
          return "verify" as const;
        }}
        onSignUp={async () => {
          await wait(500);
          return "verify" as const;
        }}
        onVerify={async (code) => {
          await wait(400);
          if (code === "000000") throw new Error("That code didn't work. Codes change every 30 seconds; try the current one.");
        }}
        onResetPassword={() => wait(500)}
        lostDeviceText="Ask your workspace owner to turn off two-step verification, then set it up again in Settings."
        minPasswordLength={10}
      />
    </div>
  );
}
