import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { ANALYTICS_CONSENT_STORAGE_KEY, ANALYTICS_PREFERENCES_EVENT, openAnalyticsPreferences } from "@/lib/analytics";

const DISABLE_FLAG = "ga-disable-G-TEST000000" as const;

vi.mock("@/lib/analytics", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/analytics")>()),
  GA_MEASUREMENT_ID: "G-TEST000000",
}));
vi.mock("@next/third-parties/google", () => ({
  GoogleAnalytics: () => <div data-testid="ga" />,
  sendGAEvent: vi.fn(),
}));

const store = new Map<string, string>();
const storage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => void store.set(key, value),
  removeItem: (key: string) => void store.delete(key),
};
const blocked = () => {
  throw new Error("bloqueado");
};

const notice = () => screen.queryByRole("complementary", { name: "Preferências de privacidade" });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const reopenFromPage = () => act(() => void window.dispatchEvent(new Event(ANALYTICS_PREFERENCES_EVENT)));

describe("AnalyticsConsent", () => {
  beforeEach(() => {
    store.clear();
    delete window[DISABLE_FLAG];
    vi.stubGlobal("localStorage", storage);
  });
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
  });

  it("aceitar, recusar e aceitar de novo liga e desliga o envio sem recarregar", () => {
    render(<AnalyticsConsent />);

    click("Aceitar métricas");
    expect(window[DISABLE_FLAG]).toBe(false);
    expect(screen.getByTestId("ga")).toBeTruthy();

    click("Preferências de métricas");
    // Reabrir o aviso não muda o consentimento já dado.
    expect(window[DISABLE_FLAG]).toBe(false);
    click("Recusar");
    expect(window[DISABLE_FLAG]).toBe(true);
    expect(screen.queryByTestId("ga")).toBeNull();
    expect(store.get(ANALYTICS_CONSENT_STORAGE_KEY)).toBe("denied");

    click("Preferências de métricas");
    click("Aceitar métricas");
    expect(window[DISABLE_FLAG]).toBe(false);
    expect(screen.getByTestId("ga")).toBeTruthy();
  });

  it.each([
    ["granted", false],
    ["denied", true],
  ])("aplica a escolha salva (%s) já no carregamento", (stored, disabled) => {
    store.set(ANALYTICS_CONSENT_STORAGE_KEY, stored);
    render(<AnalyticsConsent />);
    expect(window[DISABLE_FLAG]).toBe(disabled);
  });

  it("não liga o envio quando o aceite não pode ser salvo", () => {
    vi.stubGlobal("localStorage", { ...storage, setItem: blocked });
    render(<AnalyticsConsent />);
    click("Aceitar métricas");
    expect(window[DISABLE_FLAG]).toBe(true);
    expect(screen.queryByTestId("ga")).toBeNull();
  });

  it("mantém o envio desligado quando a leitura do armazenamento falha", () => {
    vi.stubGlobal("localStorage", { ...storage, getItem: blocked });
    render(<AnalyticsConsent />);
    expect(window[DISABLE_FLAG]).toBe(true);
  });

  it("não deixa o aceite antigo voltar quando a recusa não pode ser salva", () => {
    store.set(ANALYTICS_CONSENT_STORAGE_KEY, "granted");
    vi.stubGlobal("localStorage", { ...storage, setItem: blocked });
    render(<AnalyticsConsent />);
    click("Preferências de métricas");
    click("Recusar");
    cleanup();
    render(<AnalyticsConsent />);
    expect(window[DISABLE_FLAG]).toBe(true);
    expect(screen.queryByTestId("ga")).toBeNull();
  });

  it.each([
    ["outra aba", () => void store.set(ANALYTICS_CONSENT_STORAGE_KEY, "denied"),
      () => new StorageEvent("storage", { key: ANALYTICS_CONSENT_STORAGE_KEY })],
    ["limpeza do armazenamento em outra aba", () => store.clear(),
      () => new StorageEvent("storage", { key: null })],
    ["volta pelo cache de navegação", () => void store.set(ANALYTICS_CONSENT_STORAGE_KEY, "denied"),
      () => Object.assign(new Event("pageshow"), { persisted: true })],
  ])("desliga o envio após %s", (_origem, changeStorage, createEvent) => {
    store.set(ANALYTICS_CONSENT_STORAGE_KEY, "granted");
    render(<AnalyticsConsent />);
    expect(window[DISABLE_FLAG]).toBe(false);

    changeStorage();
    act(() => void window.dispatchEvent(createEvent()));
    expect(window[DISABLE_FLAG]).toBe(true);
    expect(screen.queryByTestId("ga")).toBeNull();
  });

  const cookieNames = () => document.cookie.split(";").map((cookie) => cookie.split("=")[0].trim()).filter(Boolean).sort();
  const writeCookies = () => {
    for (const name of ["_ga", "_ga_TEST000000", "_gallery", "sessao"]) document.cookie = `${name}=1; path=/`;
  };

  it("apaga os cookies do GA ao recusar e preserva os demais", () => {
    render(<AnalyticsConsent />);
    click("Aceitar métricas");
    writeCookies();
    click("Preferências de métricas");
    expect(cookieNames()).toEqual(["_ga", "_ga_TEST000000", "_gallery", "sessao"]);
    click("Recusar");
    expect(cookieNames()).toEqual(["_gallery", "sessao"]);
  });

  it("apaga na carga os cookies deixados por uma recusa anterior", () => {
    writeCookies();
    store.set(ANALYTICS_CONSENT_STORAGE_KEY, "denied");
    render(<AnalyticsConsent />);
    expect(cookieNames()).toEqual(["_gallery", "sessao"]);
  });

  it.each(["Recusar", "Aceitar métricas"])(
    "leva o foco ao aviso aberto pelo botão flutuante e o devolve após %s",
    (choice) => {
      store.set(ANALYTICS_CONSENT_STORAGE_KEY, "granted");
      render(<AnalyticsConsent />);

      click("Preferências de métricas");
      expect(document.activeElement).toBe(notice());
      click(choice);
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Preferências de métricas" }));
    },
  );

  it("usa o botão flutuante quando o controle de origem já não existe", () => {
    const trigger = document.body.appendChild(document.createElement("button"));
    render(<AnalyticsConsent />);
    trigger.focus();
    reopenFromPage();
    trigger.remove();
    click("Recusar");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Preferências de métricas" }));
  });

  it("não move o foco na primeira visita", () => {
    render(<AnalyticsConsent />);
    expect(notice()).toBeTruthy();
    expect(document.activeElement).toBe(document.body);
  });

  it.each(["Recusar", "Aceitar métricas"])(
    "leva o foco ao aviso reaberto pela página e o devolve após %s",
    (choice) => {
      store.set(ANALYTICS_CONSENT_STORAGE_KEY, "granted");
      const trigger = document.body.appendChild(document.createElement("button"));
      render(<AnalyticsConsent />);
      trigger.focus();

      reopenFromPage();
      expect(document.activeElement).toBe(notice());
      click(choice);
      expect(document.activeElement).toBe(trigger);
    },
  );

  it("devolve o foco ao botão da página mesmo quando o clique não o focou, como no Safari", () => {
    store.set(ANALYTICS_CONSENT_STORAGE_KEY, "granted");
    const trigger = document.body.appendChild(document.createElement("button"));
    render(<AnalyticsConsent />);
    expect(document.activeElement).toBe(document.body);

    act(() => openAnalyticsPreferences(trigger));
    expect(document.activeElement).toBe(notice());
    click("Recusar");
    expect(document.activeElement).toBe(trigger);
  });

  it("atende ao pedido da página com o aviso da primeira visita ainda aberto", () => {
    const trigger = document.body.appendChild(document.createElement("button"));
    render(<AnalyticsConsent />);
    trigger.focus();

    reopenFromPage();
    expect(document.activeElement).toBe(notice());
    // Um segundo pedido com o foco já no aviso não troca o destino do retorno.
    reopenFromPage();
    click("Recusar");
    expect(document.activeElement).toBe(trigger);
  });
});
