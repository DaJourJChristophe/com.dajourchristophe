import type { AppEvent, ArticleView, CapturedEventName, Cleanup } from './types';
import { isArticleView } from './types';
import { SECTION_HASHES } from './types';
import { addListener, composeCleanups } from './dom';
import { GuardController } from './guard-controller';
import type { PageController } from './page-controller';
import { AppState, LandingState, SplashState, ToggledState } from './states';

const PAGE_COLORS = ['black', 'blue', 'orange', 'red', 'white'] as const;
const SPLASH_SEEN_KEY = 'dc-splash-seen';

/**
 * History entry marker for panels opened inside the app, so closing a panel
 * can step back instead of stacking duplicate entries.
 */
interface PanelHistoryState {
  panel: ArticleView;
}

/**
 * Central application event bus and state machine.
 */
export class AppContext {
  private readonly controller: PageController;
  private readonly guard = new GuardController();
  private readonly bodyRoot: HTMLBodyElement;
  private readonly pageRoot: HTMLElement;

  private readonly cleanup: Cleanup;
  private state: AppState | null = null;
  private lastScrollY = 0;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /**
   * Creates the context and binds global event capture.
   *
   * @param controller - Page controller used by states.
   * @param pageRoot - Root page element used for global visual effects.
   */
  constructor(controller: PageController, pageRoot: HTMLElement) {
    this.controller = controller;
    this.bodyRoot = document.body as HTMLBodyElement;
    this.pageRoot = pageRoot;
    this.cleanup = this.bindEventSources();
  }

  /**
   * Starts the application in the splash state.
   *
   * @returns Nothing.
   */
  public start(): void {
    this.setupEditorialMotion();

    if (this.shouldSkipSplash()) {
      document.body.classList.add('splash-skipped');
      this.finishSplash();
      return;
    }

    this.transitionTo(new SplashState(this, this.controller));
  }

  /**
   * Leaves the splash and shows whatever the URL asks for (a panel hash or the landing page).
   *
   * @returns Nothing.
   */
  public finishSplash(): void {
    try {
      window.sessionStorage.setItem(SPLASH_SEEN_KEY, '1');
    } catch {
      // Storage can be unavailable (private mode); the splash simply plays again.
    }

    this.routeFromLocation();
  }

  /**
   * Closes the open panel. Steps back in history when the panel was opened in-app,
   * so the browser Back button and the close button stay in sync.
   *
   * @returns Nothing.
   */
  public closeArticle(): void {
    const state = window.history.state as PanelHistoryState | null;

    if (state && state.panel) {
      window.history.back();
      return;
    }

    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    this.showLanding();
  }

  /**
   * Stops the current state and removes global event listeners.
   *
   * @returns Nothing.
   */
  public stop(): void {
    this.state?.exit();
    this.cleanup();
  }

  /**
   * Transitions to an article-panel state.
   *
   * @param view - Article view to render.
   * @returns Nothing.
   */
  public showArticle(view: ArticleView, updateHistory = true): void {
    const sectionHash = SECTION_HASHES[view];

    if (updateHistory && window.location.hash !== `#${sectionHash}`) {
      const state: PanelHistoryState = { panel: view };
      const current = window.history.state as PanelHistoryState | null;

      // Switching between panels replaces the entry so Back returns to the landing page.
      if (current && current.panel) {
        window.history.replaceState(state, '', `#${sectionHash}`);
      } else {
        window.history.pushState(state, '', `#${sectionHash}`);
      }
    }

    this.transitionTo(new ToggledState(this, this.controller, view));
  }

  /**
   * Transitions to the landing state.
   *
   * @returns Nothing.
   */
  public showLanding(): void {
    this.transitionTo(new LandingState(this, this.controller));
  }

  /**
   * Binds all global event sources used by the context.
   *
   * @returns Cleanup callback that removes all listeners.
   */
  private bindEventSources(): Cleanup {
    return composeCleanups(
      this.bindDocumentEvent('click'),
      this.bindDocumentEvent('contextmenu'),
      this.bindDocumentEvent('dragstart'),
      this.bindDocumentEvent('drop'),
      this.bindDocumentEvent('focusin'),
      this.bindDocumentEvent('keydown'),
      this.bindDocumentEvent('pointerdown'),
      this.bindDocumentEvent('pointerleave'),
      this.bindDocumentEvent('pointermove'),
      this.bindDocumentEvent('pointerout'),
      this.bindDocumentEvent('pointerover'),
      addListener<PointerEvent>(document, 'pointermove', (event): void => {
        this.updatePageColor(event.clientX);
      }),
      addListener<PopStateEvent>(window, 'popstate', (): void => {
        this.routeFromLocation();
      }),
      addListener<Event>(window, 'scroll', (): void => {
        this.syncScrolledNavigation();
      }, { passive: true }),
      addListener<FocusEvent>(document, 'focusin', (event): void => {
        // Keyboard users tabbing back to the bar always get it back on screen.
        if (event.target instanceof Element && event.target.closest('.navigation')) {
          document.body.classList.remove('nav-hidden');
        }
      }),
      addListener<UIEvent>(window, 'resize', (event): void => {
        this.dispatchEvent({ event, target: event.target, type: 'resize' });
      })
    );
  }

  /**
   * Binds one document-level event and normalizes it into an `AppEvent`.
   *
   * @param type - Captured document event type.
   * @returns Cleanup callback for the listener.
   */
  private bindDocumentEvent(type: Exclude<CapturedEventName, 'resize'>): Cleanup {
    return addListener<Event>(document, type, (event): void => {
      this.dispatchEvent({ event, target: event.target, type });
    });
  }

  /**
   * Dispatches a captured event to the guard and active state.
   *
   * @param appEvent - Captured application event.
   * @returns Nothing.
   */
  private dispatchEvent(appEvent: AppEvent): void {
    this.guard.handleEvent(appEvent);
    this.state?.handleEvent(appEvent);
  }

  /**
   * Exits the current state and enters the next state.
   *
   * @param nextState - State instance to activate.
   * @returns Nothing.
   */
  private transitionTo(nextState: AppState): void {
    this.state?.exit();
    this.state = nextState;
    this.state.enter();
  }

  /**
   * Updates the navigation bar for the current scroll position: a surface once
   * the page moves, hidden while scrolling down, back as soon as you scroll up.
   */
  private syncScrolledNavigation(): void {
    const body = document.body;
    const y = Math.max(window.scrollY, 0);
    const delta = y - this.lastScrollY;

    body.classList.toggle('scrolled', y > 24);

    // Scroll depth for the hero layers (see _banner.scss); skipped once the
    // hero is off screen, and entirely for reduced motion.
    if (y < window.innerHeight * 1.2 && !this.reducedMotion.matches) {
      document.getElementById('banner')?.style.setProperty('--hero-scroll', `${y.toFixed(1)}px`);
    }

    if (y < 160 || delta < -6) {
      body.classList.remove('nav-hidden');
    } else if (delta > 6 && !body.classList.contains('menu-open')) {
      body.classList.add('nav-hidden');
    }

    this.lastScrollY = y;
  }

  /**
   * Underlines the navbar link of the section currently in the middle of the
   * screen, and clears it while the hero is in view.
   */
  private setupSectionSpy(): void {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.navigation .sections [data-scroll]'));
    const sections = links
      .map((link) => document.getElementById(link.dataset.scroll ?? ''))
      .filter((section): section is HTMLElement => Boolean(section))
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

    if (!sections.length || !('IntersectionObserver' in window)) {
      return;
    }

    const setActive = (id: string | null): void => {
      links.forEach((link) => {
        const isActive = link.dataset.scroll === id;
        link.parentElement?.classList.toggle('active', isActive);

        if (isActive) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const observer = new IntersectionObserver((entries): void => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        } else if (entry.target === sections[0] && entry.boundingClientRect.top > 0) {
          // Back above the first section: the hero is in view.
          setActive(null);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach((section) => observer.observe(section));
  }

  /**
   * Docks a small wordmark in the navigation once the hero's last name has
   * scrolled out of view, so the name is always on screen.
   */
  private setupNameDocking(): void {
    const name = document.querySelector('.banner .name-front');

    if (!name || !('IntersectionObserver' in window)) {
      return;
    }

    const observer = new IntersectionObserver((entries): void => {
      entries.forEach((entry) => {
        document.body.classList.toggle('name-docked', !entry.isIntersecting && entry.boundingClientRect.top < 0);
      });
    }, { rootMargin: '-80px 0px 0px 0px' });

    observer.observe(name);
  }

  /**
   * Adds understated reveal behavior to the editorial landing sections.
   */
  private setupEditorialMotion(): void {
    this.syncScrolledNavigation();
    this.setupNameDocking();
    this.setupSectionSpy();
    document.body.classList.add('js-ready');

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('.editorial [data-reveal], .editorial section').forEach((element) => {
        element.classList.add('is-revealed');
      });
      return;
    }

    const targets = document.querySelectorAll('.editorial section, .project-feature, .service-preview-row');
    const observer = new IntersectionObserver((entries): void => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });

    targets.forEach((target) => {
      target.classList.add('reveal-ready');
      observer.observe(target);
    });
  }

  /**
   * Maps the pointer position across the viewport to one of the page color bands.
   *
   * @param clientX - Horizontal pointer coordinate in viewport pixels.
   * @returns Nothing.
   */
  /**
   * Opens the panel named in the URL hash, or the landing page when there is none.
   *
   * @returns Nothing.
   */
  private routeFromLocation(): void {
    const hash = window.location.hash.replace('#', '');
    const view = this.resolveSectionHash(hash);

    if (view) {
      this.showArticle(view, false);
      return;
    }

    this.showLanding();
  }

  /**
   * Skips the splash on repeat visits in the same session, for deep links and
   * for visitors who prefer reduced motion.
   *
   * @returns `true` when the splash should not play.
   */
  private shouldSkipSplash(): boolean {
    let seen = false;

    try {
      seen = window.sessionStorage.getItem(SPLASH_SEEN_KEY) === '1';
    } catch {
      seen = false;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasDeepLink = Boolean(this.resolveSectionHash(window.location.hash.replace('#', '')));

    return seen || prefersReducedMotion || hasDeepLink;
  }

  /**
   * Maps public section hashes to internal article views.
   */
  private resolveSectionHash(hash: string): ArticleView | null {
    if (isArticleView(hash)) {
      return hash;
    }

    const entries = Object.entries(SECTION_HASHES) as Array<[ArticleView, string]>;
    return entries.find(([, sectionHash]) => sectionHash === hash)?.[0] ?? null;
  }

  private updatePageColor(clientX: number): void {
    const windowWidth = Math.max(window.innerWidth, 1);
    const regionWidth = windowWidth / PAGE_COLORS.length;
    const rawIndex = Math.floor(clientX / regionWidth);
    const index = Math.max(0, Math.min(rawIndex, PAGE_COLORS.length - 1));
    const selectedColor = PAGE_COLORS[index];

    PAGE_COLORS.forEach((color) => {
      if (color !== selectedColor && this.pageRoot.classList.contains(color)) {
        this.pageRoot.classList.remove(color);
      }

      if (color !== selectedColor && this.bodyRoot.classList.contains(color)) {
        this.bodyRoot.classList.remove(color);
      }
    });

    this.pageRoot.classList.add(selectedColor);
    this.bodyRoot.classList.add(selectedColor);
  }
}
