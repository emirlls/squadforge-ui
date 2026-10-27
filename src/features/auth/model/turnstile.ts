/** Cloudflare's script in explicit mode: nothing renders until the app calls turnstile.render. */
export const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

/** 'render' solves the challenge as soon as the widget renders; 'execute' only once a token is asked for. */
export type TurnstileExecution = 'render' | 'execute';

/** Render options of window.turnstile, as far as the app uses them. */
export interface TurnstileRenderOptions {
  sitekey: string;
  action: string;
  execution: TurnstileExecution;
  appearance: 'always' | 'execute' | 'interaction-only';
  theme: 'auto' | 'light' | 'dark';
  language: string;
  size: 'normal' | 'flexible' | 'compact';
  'response-field': boolean;
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': (code: string) => void;
  'timeout-callback': () => void;
}

/** The part of Cloudflare's window.turnstile the app uses. */
export interface Turnstile {
  /** The widget id; undefined when the widget could not be rendered. */
  render(container: HTMLElement, options: TurnstileRenderOptions): string | undefined;
  execute(widgetId: string): void;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let loading: Promise<Turnstile> | null = null;

/**
 * Adds Cloudflare's script once, when the first protected form needs it. A script element rather than inline code:
 * the CSP allows https://challenges.cloudflare.com but no inline scripts. A failed load is tried again next time.
 */
export const loadTurnstile = (): Promise<Turnstile> => {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      script.remove();
      loading = null;
      reject(new Error('Cloudflare Turnstile could not be loaded.'));
    };
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail());
    script.onerror = fail;
    document.head.append(script);
  });
  return loading;
};

/** Why a request got no token: the script did not load, or no token came in time. */
export class CaptchaError extends Error {
  readonly reason: 'timeout' | 'unavailable';

  constructor(reason: 'timeout' | 'unavailable') {
    super(reason === 'timeout' ? 'No Turnstile token came in time.' : 'Cloudflare Turnstile could not be loaded.');
    this.name = 'CaptchaError';
    this.reason = reason;
  }
}

export interface TurnstileWidgetSettings {
  action: string;
  execution: TurnstileExecution;
  /** How long getToken waits, loading the script included, before it gives up. */
  timeoutMs: number;
  load: () => Promise<Turnstile>;
}

export interface TurnstileWidgetTarget {
  container: HTMLElement;
  siteKey: string;
  theme: 'light' | 'dark';
  language: string;
}

interface Waiter {
  promise: Promise<string>;
  resolve: (token: string) => void;
  reject: (error: CaptchaError) => void;
  timer: ReturnType<typeof setTimeout>;
}

/**
 * One Turnstile widget, invisible unless Cloudflare wants an interaction, and the tokens it solves. Tokens are
 * single-use: each one goes to exactly one request, then the widget starts over for the next. Talks to Turnstile only
 * through the object `load` gives, so it is tested with a fake one.
 */
export class TurnstileWidget {
  private readonly settings: TurnstileWidgetSettings;
  private target: TurnstileWidgetTarget | null = null;
  private turnstile: Turnstile | null = null;
  private widgetId: string | null = null;
  private loading = false;
  /** Solved and not handed out yet. */
  private token: string | null = null;
  private waiter: Waiter | null = null;

  constructor(settings: TurnstileWidgetSettings) {
    this.settings = settings;
  }

  /** Renders the widget into the container, loading the script first when needed. */
  attach(target: TurnstileWidgetTarget) {
    this.detach();
    this.target = target;
    this.render();
  }

  /** Removes the widget. A request still waiting is served by the next attach, or times out. */
  detach() {
    if (this.turnstile && this.widgetId) this.turnstile.remove(this.widgetId);
    this.target = null;
    this.widgetId = null;
    this.token = null;
  }

  /** The next unused token. Rejects with a CaptchaError when the script does not load or no token comes in time. */
  getToken(): Promise<string> {
    if (this.token) return Promise.resolve(this.handOut(this.token));
    if (!this.waiter) {
      this.waiter = this.wait();
      if (this.widgetId) this.execute();
      else this.render();
    }
    return this.waiter.promise;
  }

  private render() {
    if (!this.target || this.widgetId || this.loading) return;
    this.loading = true;
    this.settings.load().then(
      (turnstile) => {
        this.loading = false;
        this.mount(turnstile);
      },
      () => {
        this.loading = false;
        this.settle()?.reject(new CaptchaError('unavailable'));
      },
    );
  }

  private mount(turnstile: Turnstile) {
    // Gone (or already rendered by a later attach) while the script loaded.
    if (!this.target || this.widgetId) return;
    const { container, siteKey, theme, language } = this.target;
    this.turnstile = turnstile;
    this.widgetId =
      turnstile.render(container, {
        sitekey: siteKey,
        action: this.settings.action,
        execution: this.settings.execution,
        appearance: 'interaction-only',
        theme,
        language,
        size: 'flexible',
        'response-field': false,
        callback: (token) => this.receive(token),
        // Turnstile refreshes expired tokens, retries failures and restarts timed out challenges by itself.
        'expired-callback': () => this.discard(),
        'error-callback': () => this.discard(),
        'timeout-callback': () => this.discard(),
      }) ?? null;
    if (this.waiter) this.execute();
  }

  /** Starts the challenge for a waiting request; in render mode the widget runs it by itself. */
  private execute() {
    if (this.settings.execution === 'execute' && this.turnstile && this.widgetId) {
      this.turnstile.execute(this.widgetId);
    }
  }

  private receive(token: string) {
    const waiter = this.settle();
    if (waiter) waiter.resolve(this.handOut(token));
    else this.token = token;
  }

  private discard() {
    this.token = null;
  }

  private handOut(token: string) {
    this.token = null;
    // After Turnstile's own callback has returned.
    queueMicrotask(() => this.restart());
    return token;
  }

  /** A fresh challenge for the next request (render mode solves it right away, execute mode when asked). */
  private restart() {
    if (this.turnstile && this.widgetId) this.turnstile.reset(this.widgetId);
  }

  private wait(): Waiter {
    let resolve!: (token: string) => void;
    let reject!: (error: CaptchaError) => void;
    const promise = new Promise<string>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    const timer = setTimeout(() => {
      this.settle()?.reject(new CaptchaError('timeout'));
      this.restart();
    }, this.settings.timeoutMs);
    return { promise, resolve, reject, timer };
  }

  private settle() {
    const waiter = this.waiter;
    if (waiter) {
      clearTimeout(waiter.timer);
      this.waiter = null;
    }
    return waiter;
  }
}
