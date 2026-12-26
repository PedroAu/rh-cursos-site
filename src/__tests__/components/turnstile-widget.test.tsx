import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useTurnstile } from "@/components/common/turnstile-widget";

type Options = {
  sitekey: string;
  action: string;
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => boolean;
  "unsupported-callback": () => void;
};

const api = { render: vi.fn(), reset: vi.fn(), remove: vi.fn() };

function Probe() {
  const challenge = useTurnstile("checkout");
  return (
    <div>
      <output data-testid="state">{challenge.pending ? "pending" : (challenge.token ?? "off")}</output>
      <button type="button" onClick={challenge.reset}>reset</button>
      {challenge.widget}
    </div>
  );
}

function options(): Options {
  return api.render.mock.calls.at(-1)?.[1] as Options;
}

beforeEach(() => {
  api.render.mockReset().mockReturnValue("widget-1");
  api.reset.mockReset();
  api.remove.mockReset();
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  delete window.turnstile;
});

describe("useTurnstile", () => {
  it("renders nothing and never blocks without a site key", () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    render(<Probe />);
    expect(screen.getByTestId("state")).toHaveTextContent("off");
    expect(screen.queryByRole("group", { name: "Verificação de segurança" })).not.toBeInTheDocument();
  });

  it("stays pending until the challenge hands over a token, and drops it when it expires", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    window.turnstile = api;
    render(<Probe />);

    await waitFor(() => expect(api.render).toHaveBeenCalledOnce());
    expect(options()).toMatchObject({ sitekey: "site-key", action: "checkout" });
    expect(screen.getByRole("group", { name: "Verificação de segurança" })).toBeInTheDocument();
    expect(screen.getByTestId("state")).toHaveTextContent("pending");

    act(() => options().callback("token-1"));
    expect(screen.getByTestId("state")).toHaveTextContent("token-1");

    act(() => options()["expired-callback"]());
    expect(screen.getByTestId("state")).toHaveTextContent("pending");
  });

  it("asks for a new token on reset", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    window.turnstile = api;
    render(<Probe />);
    await waitFor(() => expect(api.render).toHaveBeenCalledOnce());
    act(() => options().callback("token-1"));

    await userEvent.click(screen.getByRole("button", { name: "reset" }));

    expect(api.reset).toHaveBeenCalledWith("widget-1");
    expect(screen.getByTestId("state")).toHaveTextContent("pending");
    expect(api.render).toHaveBeenCalledOnce();
  });

  it("explains a challenge error and renders a new widget on retry", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    window.turnstile = api;
    render(<Probe />);
    await waitFor(() => expect(api.render).toHaveBeenCalledOnce());

    act(() => void options()["error-callback"]());
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar a verificação");
    // Sem widget, quem decide é o servidor: o formulário não pode ficar preso.
    expect(screen.getByTestId("state")).toHaveTextContent("off");

    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));

    await waitFor(() => expect(api.render).toHaveBeenCalledTimes(2));
    expect(api.remove).toHaveBeenCalledWith("widget-1");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByTestId("state")).toHaveTextContent("pending");
  });

  it("does not hold the form in an unsupported browser", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    window.turnstile = api;
    render(<Probe />);
    await waitFor(() => expect(api.render).toHaveBeenCalledOnce());

    act(() => options()["unsupported-callback"]());

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByTestId("state")).toHaveTextContent("off");
  });

  it("gives up on a script that never answers", async () => {
    vi.useFakeTimers();
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    const append = vi.spyOn(document.head, "appendChild").mockImplementation((node) => node);
    try {
      render(<Probe />);
      expect(screen.getByTestId("state")).toHaveTextContent("pending");

      await act(async () => { await vi.advanceTimersByTimeAsync(10_000); });

      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(screen.getByTestId("state")).toHaveTextContent("off");
    } finally {
      append.mockRestore();
      vi.useRealTimers();
    }
  });

  it("loads the script again after a failed download", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    const appended: HTMLScriptElement[] = [];
    const append = vi.spyOn(document.head, "appendChild").mockImplementation((node) => {
      appended.push(node as HTMLScriptElement);
      return node;
    });
    render(<Probe />);

    expect(appended[0]?.src).toBe("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit");
    await act(async () => appended[0]?.onerror?.(new Event("error")));
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(appended).toHaveLength(2);

    window.turnstile = api;
    await act(async () => appended[1]?.onload?.(new Event("load")));
    expect(api.render).toHaveBeenCalledOnce();
    append.mockRestore();
  });
});
