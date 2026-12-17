import type { JSX } from "@solidjs/web";
import { Match, Switch, createSignal } from "solid-js";
import { AutoHeight } from "@ashlar-ui/ui/components/auto-height";
import { Button } from "@ashlar-ui/ui/components/button";
import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "@ashlar-ui/ui/components/bottom-sheet";
import { DownloadIcon, LinkIcon, TrashIcon, XIcon } from "@ashlar-ui/ui/icons";

type View = "options" | "invite" | "export" | "delete";

// Each view fades in as the sheet eases to its height.
const enter = "flex flex-col transition-[opacity,filter,translate] duration-300 ease-out starting:translate-y-1 starting:opacity-0 starting:blur-[2px] motion-reduce:transition-none";

function Header(props: { title: string }) {
  return (
    <div class="flex items-center justify-between gap-3 pb-group">
      <BottomSheetTitle class="text-ui-lg">{props.title}</BottomSheetTitle>
      <BottomSheetClose as={Button} variant="secondary" size="icon-sm" class="rounded-full" aria-label="Close">
        <XIcon />
      </BottomSheetClose>
    </div>
  );
}

function Row(props: { icon: JSX.Element; label: string; danger?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      class={
        "flex h-12 w-full cursor-pointer items-center gap-3 rounded-xl bg-well px-4 text-ui font-medium outline-none transition-[background-color,scale] duration-150 active:scale-98 hover:bg-fill-hover focus-key:focus-border [&_svg]:size-4.5 " +
        (props.danger ? "text-destructive-text" : "text-foreground")
      }
    >
      {props.icon}
      {props.label}
    </button>
  );
}

function Detail(props: { icon: JSX.Element; danger?: boolean; title: string; children: JSX.Element; action: JSX.Element; onBack: () => void }) {
  return (
    <div class={enter}>
      <div class="mb-group flex items-start justify-between">
        <div
          class={
            "grid size-11 place-items-center rounded-full [&_svg]:size-5 " +
            (props.danger ? "bg-destructive/10 text-destructive-text" : "bg-well text-foreground")
          }
        >
          {props.icon}
        </div>
        <BottomSheetClose as={Button} variant="secondary" size="icon-sm" class="rounded-full" aria-label="Close">
          <XIcon />
        </BottomSheetClose>
      </div>
      <BottomSheetTitle class="text-ui-lg">{props.title}</BottomSheetTitle>
      <BottomSheetDescription class="mt-related">{props.children}</BottomSheetDescription>
      <div class="mt-section grid grid-cols-2 gap-related">
        <Button variant="secondary" size="lg" class="rounded-full" onClick={props.onBack}>
          Back
        </Button>
        {props.action}
      </div>
    </div>
  );
}

export default function BottomSheetDynamic() {
  const [view, setView] = createSignal<View>("options");
  return (
    <BottomSheet floating onOpenChange={(o) => !o && setTimeout(() => setView("options"), 300)}>
      <BottomSheetTrigger as={Button} variant="secondary">Workspace options</BottomSheetTrigger>
      <BottomSheetContent showHandle={false}>
        <AutoHeight contentClass="p-group">
          <Switch>
            <Match when={view() === "options"}>
              <div class={enter}>
                <Header title="Northwind workspace" />
                <div class="flex flex-col gap-related">
                  <Row icon={<LinkIcon />} label="Invite people" onClick={() => setView("invite")} />
                  <Row icon={<DownloadIcon />} label="Export everything" onClick={() => setView("export")} />
                  <Row icon={<TrashIcon />} label="Delete workspace" danger onClick={() => setView("delete")} />
                </div>
              </div>
            </Match>
            <Match when={view() === "invite"}>
              <Detail
                icon={<LinkIcon />}
                title="Invite people"
                onBack={() => setView("options")}
                action={
                  <BottomSheetClose as={Button} size="lg" class="rounded-full">
                    Copy link
                  </BottomSheetClose>
                }
              >
                Anyone with the link joins as a member. It stops working after seven days.
              </Detail>
            </Match>
            <Match when={view() === "export"}>
              <Detail
                icon={<DownloadIcon />}
                title="Export everything"
                onBack={() => setView("options")}
                action={
                  <BottomSheetClose as={Button} size="lg" class="rounded-full">
                    Start export
                  </BottomSheetClose>
                }
              >
                Projects, comments and files go into one archive. We email a download link when it is ready, usually
                within an hour. Members and billing history are not included.
              </Detail>
            </Match>
            <Match when={view() === "delete"}>
              <Detail
                icon={<TrashIcon />}
                danger
                title="Delete workspace?"
                onBack={() => setView("options")}
                action={
                  <BottomSheetClose as={Button} variant="destructive" size="lg" class="rounded-full">
                    Delete
                  </BottomSheetClose>
                }
              >
                Every project and file in Northwind goes for good, for all 14 members. This cannot be undone.
              </Detail>
            </Match>
          </Switch>
        </AutoHeight>
      </BottomSheetContent>
    </BottomSheet>
  );
}
