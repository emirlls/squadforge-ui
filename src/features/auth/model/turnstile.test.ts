import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CaptchaError,
  TURNSTILE_SCRIPT_URL,
  TurnstileWidget,
  type Turnstile,
  type TurnstileExecution,
  type TurnstileRenderOptions,
} from './turnstile';

const TIMEOUT_MS = 30_000;

/** Stands in for window.turnstile; `solve` plays Cloudflare handing the last rendered widget a token. */
const fakeTurnstile = () => {
  const rendered: TurnstileRenderOptions[] = [];
  const turnstile = {
    render: vi.fn((_container: HTMLElement, options: TurnstileRenderOptions) => {
      rendered.push(options);
      return `widget-${rendered.length}`;
    }),
    execute: vi.fn(),
    reset: vi.fn(),
    remove: vi.fn(),
  } satisfies Turnstile;
  const options = () => rendered.at(-1)!;
  return { turnstile, options, solve: (token: string) => options().callback(token) };
};

const setup = (execution: TurnstileExecution = 'render', load?: () => Promise<Turnstile>) => {
  const fake = fakeTurnstile();
  const widget = new TurnstileWidget({
    action: 'register',
    execution,
    timeoutMs: TIMEOUT_MS,
    load: load ?? (() => Promise.resolve(fake.turnstile)),
  });
  const attach = () =>
    widget.attach({ container: document.createElement('div'), siteKey: 'site-key', theme: 'dark', language: 'tr' });
  return { ...fake, widget, attach };
};

/** Lets the script load (an already settled promise in these tests) reach the widget. */
const flush = () => Promise.resolve();

describe('TurnstileWidget', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders invisibly with the action, theme and language of the form', async () => {
    const { turnstile, options, attach } = setup();
    attach();
    await flush();

    expect(turnstile.render).toHaveBeenCalledTimes(1);
    expect(options()).toMatchObject({
      sitekey: 'site-key',
      action: 'register',
      execution: 'render',
      appearance: 'interaction-only',
      theme: 'dark',
      language: 'tr',
      'response-field': false,
    });
  });

  it('hands a token solved before the submit to one request, then starts over for the next', async () => {
    const { turnstile, widget, attach, solve } = setup();
    attach();
    await flush();
    solve('first');

    expect(await widget.getToken()).toBe('first');
    expect(turnstile.reset).toHaveBeenCalledWith('widget-1');

    const next = widget.getToken();
    solve('second');
    expect(await next).toBe('second');
  });

  it('waits for the token when asked before the widget exists', async () => {
    const { widget, attach, solve } = setup();
    const token = widget.getToken();
    attach();
    await flush();
    solve('late');

    expect(await token).toBe('late');
  });

  it('does not hand out an expired token', async () => {
    const { widget, attach, solve, options } = setup();
    attach();
    await flush();
    solve('stale');
    options()['expired-callback']();

    const token = widget.getToken();
    solve('fresh');
    expect(await token).toBe('fresh');
  });

  it('runs an execute-mode challenge only when a token is asked for', async () => {
    const { turnstile, widget, attach, solve } = setup('execute');
    attach();
    await flush();
    expect(turnstile.execute).not.toHaveBeenCalled();

    const token = widget.getToken();
    expect(turnstile.execute).toHaveBeenCalledWith('widget-1');
    solve('on-demand');
    expect(await token).toBe('on-demand');
  });

  it('runs an execute-mode challenge asked for before the script loaded once the widget renders', async () => {
    const { turnstile, widget, attach, solve } = setup('execute');
    attach();
    const token = widget.getToken();
    expect(turnstile.execute).not.toHaveBeenCalled();

    await flush();
    expect(turnstile.execute).toHaveBeenCalledWith('widget-1');
    solve('on-demand');
    expect(await token).toBe('on-demand');
  });

  it('gives up after the timeout and starts the challenge over', async () => {
    vi.useFakeTimers();
    const { turnstile, widget, attach } = setup();
    attach();
    await flush();

    const failed = expect(widget.getToken()).rejects.toEqual(new CaptchaError('timeout'));
    vi.advanceTimersByTime(TIMEOUT_MS);
    await failed;
    expect(turnstile.reset).toHaveBeenCalledWith('widget-1');
  });

  it('fails fast when the script cannot be loaded, and loads it again for the next request', async () => {
    const fake = fakeTurnstile();
    const load = vi.fn<() => Promise<Turnstile>>().mockRejectedValue(new Error('blocked'));
    const { widget, attach } = setup('render', load);
    attach();

    await expect(widget.getToken()).rejects.toMatchObject({ reason: 'unavailable' });

    load.mockResolvedValue(fake.turnstile);
    const token = widget.getToken();
    await flush();
    fake.solve('after-retry');
    expect(await token).toBe('after-retry');
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('removes the widget on detach and ignores a script that loads after the form is gone', async () => {
    const { turnstile, widget, attach } = setup();
    attach();
    await flush();
    widget.detach();
    expect(turnstile.remove).toHaveBeenCalledWith('widget-1');

    attach();
    widget.detach();
    await flush();
    expect(turnstile.render).toHaveBeenCalledTimes(1);
  });
});

describe('loadTurnstile', () => {
  const scripts = () => document.head.querySelectorAll<HTMLScriptElement>(`script[src="${TURNSTILE_SCRIPT_URL}"]`);

  // The loader remembers its script across calls, so every test starts from a fresh module.
  const importLoader = async () => (await import('./turnstile')).loadTurnstile;

  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    delete window.turnstile;
    document.head.replaceChildren();
  });

  it('adds the script once, asynchronously, and resolves with window.turnstile', async () => {
    const loadTurnstile = await importLoader();
    const first = loadTurnstile();
    const second = loadTurnstile();

    expect(scripts()).toHaveLength(1);
    expect(scripts()[0].async).toBe(true);

    const { turnstile } = fakeTurnstile();
    window.turnstile = turnstile;
    scripts()[0].dispatchEvent(new Event('load'));
    expect(await first).toBe(turnstile);
    expect(await second).toBe(turnstile);
  });

  it('drops a script that failed to load, so the next call tries again', async () => {
    const loadTurnstile = await importLoader();
    const failed = loadTurnstile();
    scripts()[0].dispatchEvent(new Event('error'));

    await expect(failed).rejects.toThrow();
    expect(scripts()).toHaveLength(0);

    void loadTurnstile();
    expect(scripts()).toHaveLength(1);
  });

  it('adds nothing once Turnstile is there', async () => {
    const loadTurnstile = await importLoader();
    const { turnstile } = fakeTurnstile();
    window.turnstile = turnstile;

    expect(await loadTurnstile()).toBe(turnstile);
    expect(scripts()).toHaveLength(0);
  });
});
