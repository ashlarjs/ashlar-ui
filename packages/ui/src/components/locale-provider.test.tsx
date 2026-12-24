import { useLocale as useKobalteLocale } from "@kobalte/core/i18n";
import { createMemo, createSignal, Loading } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, settle } from "../test/render";
import { Calendar } from "./calendar";
import { CloseButton } from "./close-button";
import { en, LocaleProvider, LocaleText, mergeMessages, useFormatLocale, useI18n, useLabels, type UiMessagesInput } from "./locale-provider";
import { ja } from "./locales/ja";
import { zhHans } from "./locales/zh-hans";
import { zhHant } from "./locales/zh-hant";
import { Pagination } from "./pagination";

afterEach(cleanup);

const text = (sel: string) => document.querySelector(sel)?.textContent;
const label = (sel: string) => document.querySelector(sel)?.getAttribute("aria-label");

describe("mergeMessages", () => {
  it("replaces keys deeply and keeps the rest", () => {
    const out = mergeMessages(en, { pagination: { nextPage: "Onward" } });
    expect(out.pagination.nextPage).toBe("Onward");
    expect(out.pagination.previousPage).toBe("Previous page");
    expect(out.calendar).toBe(en.calendar);
  });

  it("skips undefined values", () => {
    expect(mergeMessages(en, { closeButton: { close: undefined } }).closeButton.close).toBe("Close");
  });
});

describe("locale files", () => {
  it("cover every key English has", () => {
    const keys = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v).map((s) => `${k}.${s}`) : [k]));
    const want = keys(en).sort();
    for (const dict of [ja, zhHans, zhHant]) expect(keys(dict).sort()).toEqual(want);
  });
});

describe("LocaleProvider", () => {
  it("uses English without a provider", async () => {
    render(() => <CloseButton />);
    await settle();
    expect(label('[data-slot="close-button"]')).toBe("Close");
  });

  it("switches every component's words with `messages`", async () => {
    render(() => (
      <LocaleProvider locale="ja" messages={ja}>
        <CloseButton />
        <Pagination page={2} pageCount={9} onPageChange={() => {}} />
      </LocaleProvider>
    ));
    await settle();
    expect(label('[data-slot="close-button"]')).toBe("閉じる");
    expect(label('nav[data-slot="pagination"]')).toBe("ページ送り");
  });

  it("nests, with the inner provider winning per key", async () => {
    render(() => (
      <LocaleProvider locale="zh-Hant" messages={zhHant}>
        <LocaleProvider messages={{ closeButton: { close: "收起" } }}>
          <CloseButton />
          <Probe />
        </LocaleProvider>
      </LocaleProvider>
    ));
    await settle();
    expect(label('[data-slot="close-button"]')).toBe("收起");
    expect(text("#probe")).toBe("zh-Hant|上一頁");
  });

  it("lets a component's `labels` override the provider", async () => {
    render(() => (
      <LocaleProvider messages={ja}>
        <Calendar labels={{ nextMonth: "Forward" }} />
      </LocaleProvider>
    ));
    await settle();
    expect(document.querySelector('[aria-label="Forward"]')).not.toBeNull();
    expect(document.querySelector('[aria-label="前の月"]')).not.toBeNull();
  });

  it("follows a locale switch", async () => {
    const [dict, setDict] = createSignal<UiMessagesInput>(en);
    render(() => (
      <LocaleProvider messages={dict()}>
        <CloseButton />
      </LocaleProvider>
    ));
    await settle();
    expect(label('[data-slot="close-button"]')).toBe("Close");
    setDict(zhHans);
    await settle();
    expect(label('[data-slot="close-button"]')).toBe("关闭");
  });

  it("waits in <Loading> for a dictionary loaded on demand", async () => {
    let resolve!: (d: UiMessagesInput) => void;
    const pending = new Promise<UiMessagesInput>((r) => (resolve = r));
    render(() => {
      const dict = createMemo(async () => pending);
      return (
        <Loading fallback={<p id="fallback">…</p>}>
          <LocaleProvider messages={dict()}>
            <CloseButton />
          </LocaleProvider>
        </Loading>
      );
    });
    await settle();
    expect(document.querySelector("#fallback")).not.toBeNull();
    resolve(ja);
    await settle();
    expect(label('[data-slot="close-button"]')).toBe("閉じる");
  });

  it("passes the locale to Kobalte and reports direction", async () => {
    render(() => (
      <LocaleProvider locale="ar">
        <Probe />
      </LocaleProvider>
    ));
    await settle();
    expect(text("#kobalte")).toBe("ar|rtl");
    expect(text("#dir")).toBe("rtl");
  });

  it("translates by path with `t` and renders one word with LocaleText", async () => {
    render(() => (
      <LocaleProvider messages={ja}>
        <Probe />
        <span id="text">
          <LocaleText path="outline.backToTop" />
        </span>
      </LocaleProvider>
    ));
    await settle();
    expect(text("#t")).toBe("3 / 9 ページ");
    expect(text("#text")).toBe("トップへ戻る");
  });
});

describe("useFormatLocale", () => {
  it("prefers the component's own locale, then the provider's", async () => {
    render(() => (
      <LocaleProvider locale="de-DE">
        <Format id="inherit" />
        <Format id="own" own="fr-FR" />
      </LocaleProvider>
    ));
    await settle();
    expect(text("#inherit")).toBe("de-DE");
    expect(text("#own")).toBe("fr-FR");
  });

  it("falls back to the browser's language after mount", async () => {
    render(() => <Format id="root" />);
    await settle();
    expect(text("#root")).toBe(navigator.language);
  });
});

function Probe() {
  const i18n = useI18n();
  const labels = useLabels("pagination");
  const kobalte = useKobalteLocale();
  return (
    <>
      <span id="probe">{`${i18n.locale()}|${labels().previousPage}`}</span>
      <span id="dir">{i18n.dir()}</span>
      <span id="kobalte">{`${kobalte.locale()}|${kobalte.direction()}`}</span>
      <span id="t">{i18n.t("pagination.pageOf", 3, 9)}</span>
    </>
  );
}

function Format(props: { id: string; own?: string }) {
  const locale = useFormatLocale(() => props.own);
  return <span id={props.id}>{locale()}</span>;
}
