import type { AppElements, AppEvent, ArticleView } from './types';
import { isArticleView } from './types';
import { hitsElement, isElementTarget } from './dom';

/**
 * Public profiles shown in the Social panel. A profile is only rendered when it
 * has a URL, so a missing handle never produces a link to a generic homepage.
 */
const SOCIAL_PROFILES: ReadonlyArray<{ name: string; handle: string; url: string; icon: string }> = [
  {
    name: 'LinkedIn',
    handle: '',
    url: '',
    icon: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4z"/>'
  },
  {
    name: 'GitHub',
    handle: 'github.com/DaJourJChristophe',
    url: 'https://github.com/DaJourJChristophe',
    icon: '<path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.86v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/>'
  },
  {
    name: 'Instagram',
    handle: '',
    url: '',
    icon: '<path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm4.9-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 4.1c2.6 0 2.9 0 3.9.06 2.6.12 3.8 1.36 3.94 3.94.05 1 .06 1.3.06 3.9s0 2.9-.06 3.9c-.12 2.58-1.33 3.82-3.94 3.94-1 .05-1.3.06-3.9.06s-2.9 0-3.9-.06c-2.62-.12-3.82-1.37-3.94-3.94C4.1 14.9 4.1 14.6 4.1 12s0-2.9.06-3.9C4.28 5.52 5.5 4.28 8.1 4.16c1-.05 1.3-.06 3.9-.06zM12 2.4c-2.6 0-2.93 0-3.96.06-3.5.16-5.42 2.1-5.58 5.58C2.4 9.07 2.4 9.4 2.4 12s0 2.93.06 3.96c.16 3.48 2.1 5.42 5.58 5.58 1.03.05 1.36.06 3.96.06s2.93 0 3.96-.06c3.47-.16 5.43-2.1 5.58-5.58.05-1.03.06-1.36.06-3.96s0-2.93-.06-3.96c-.16-3.47-2.1-5.42-5.58-5.58C14.93 2.4 14.6 2.4 12 2.4z"/>'
  },
  {
    name: 'Facebook',
    handle: '',
    url: '',
    icon: '<path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46h1.55V4.47A20 20 0 0 0 14.3 4.3c-2.24 0-3.78 1.37-3.78 3.88v2.32H8v3h2.52V21z"/>'
  }
];

const CONTACT_EMAIL = 'contact@dajourchristophe.com';

const CLOSE_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ARROW_ICON = '<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const EXTERNAL_ICON = '<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PLUS_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const COPY_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

/**
 * Builds the shared close button rendered at the top of every panel.
 *
 * @param label - Panel name used in the accessible label.
 * @returns Close button markup.
 */
function closeButton(label: string): string {
  return `<button class="button close" id="close" type="button" aria-label="Close ${label} panel">${CLOSE_ICON}</button>`;
}

/**
 * Owns article rendering and high-level click routing for the static page shell.
 */
export class PageController {
  private readonly elements: AppElements;
  private returnFocus: HTMLElement | null = null;
  private copyResetId = 0;

  /**
   * Creates a controller for the resolved page shell.
   *
   * @param elements - Required DOM handles for the page shell.
   */
  constructor(elements: AppElements) {
    this.elements = elements;
  }

  /**
   * Closes the article panel, clears active navigation state and returns focus
   * to the control that opened the panel.
   *
   * @returns Nothing.
   */
  public closeArticle(): void {
    const wasOpen = this.elements.articleTarget.classList.contains('open');

    this.clearActiveButtons();
    this.elements.articleTarget.classList.remove('open');

    if (wasOpen && this.returnFocus && document.contains(this.returnFocus)) {
      this.returnFocus.focus({ preventScroll: true });
    }

    this.returnFocus = null;
  }

  /**
   * Hides the shared body background treatment while a toggled panel is active.
   *
   * @returns Nothing.
   */
  public hideBodyBackground(): void {
    document.body.classList.add('hide');
  }

  /**
   * Hides the landing banner while a toggled panel is active.
   *
   * @returns Nothing.
   */
  public hideBanner(): void {
    this.elements.bannerElement.classList.add('hide');
  }

  /**
   * Hides the left summary rail while a toggled panel is active.
   *
   * @returns Nothing.
   */
  public hideLeftMenu(): void {
    this.elements.leftMenuElement.classList.add('hide');
  }

  /**
   * Hides the landing footer while a toggled panel is active.
   *
   * @returns Nothing.
   */
  public hideFooter(): void {
    this.elements.footerElement.classList.add('hide');
  }

  /**
   * Hides the landing spacer while a toggled panel is active.
   *
   * @returns Nothing.
   */
  public hideSpacer(): void {
    this.elements.spacerElement.classList.add('hide');
  }

  /**
   * Marks the page as ready so the splash overlay fades out and entrance animations run.
   *
   * @returns Nothing.
   */
  public markReady(): void {
    document.body.classList.add('is-ready');
  }

  /**
   * Renders and opens one article panel, then moves focus into it.
   *
   * @param view - Article view to render.
   * @returns Nothing.
   */
  public openArticle(view: ArticleView): void {
    const active = document.activeElement;

    if (!this.elements.articleTarget.classList.contains('open') && active instanceof HTMLElement && active !== document.body) {
      this.returnFocus = active;
    }

    this.renderView(view);
    this.clearActiveButtons();

    const activeButton = this.getActiveButton(view);

    if (activeButton && activeButton.parentElement && activeButton.closest('.navigation')) {
      activeButton.parentElement.classList.add('active');
      activeButton.setAttribute('aria-current', 'page');
    }

    this.elements.articleTarget.scrollTop = 0;
    this.elements.articleTarget.classList.add('open');

    const closeControl = this.elements.articleTarget.querySelector<HTMLElement>('#close');

    if (closeControl) {
      closeControl.focus({ preventScroll: true });
    }
  }

  /**
   * Restores the landing banner when returning to the base state.
   *
   * @returns Nothing.
   */
  public showBanner(): void {
    this.elements.bannerElement.classList.remove('hide');
  }

  /**
   * Restores the left summary rail on the landing state.
   *
   * @returns Nothing.
   */
  public showLeftMenu(): void {
    this.elements.leftMenuElement.classList.remove('hide');
  }

  /**
   * Restores the landing footer on the base state.
   *
   * @returns Nothing.
   */
  public showFooter(): void {
    this.elements.footerElement.classList.remove('hide');
  }

  /**
   * Restores the landing spacer on the base state.
   *
   * @returns Nothing.
   */
  public showSpacer(): void {
    this.elements.spacerElement.classList.remove('hide');
  }

  /**
   * Restores the shared body background treatment on the landing state.
   *
   * @returns Nothing.
   */
  public showBodyBackground(): void {
    document.body.classList.remove('hide');
  }

  /**
   * Scrolls to a page section, gives it focus for keyboard and screen-reader
   * users, and records it in the address bar so the position can be shared.
   *
   * @param sectionId - Id of the target section (`work`, `expertise`, ...).
   * @returns Nothing.
   */
  public scrollToSection(sectionId: string): void {
    const section = document.getElementById(sectionId);

    if (!section) {
      return;
    }

    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    section.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    section.focus({ preventScroll: true });
    window.history.replaceState(null, '', `#${sectionId}`);
  }

  /**
   * Closes the phone/tablet menu and resets its toggle.
   *
   * @param restoreFocus - Move focus back to the toggle (used for Escape).
   * @returns Nothing.
   */
  public closeMobileMenu(restoreFocus = false): void {
    if (!document.body.classList.contains('menu-open')) {
      return;
    }

    document.body.classList.remove('menu-open');
    const toggle = document.getElementById('menu-toggle');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-label', 'Open navigation menu');
    document.getElementById('mobile-menu')?.setAttribute('aria-hidden', 'true');

    if (restoreFocus) {
      toggle?.focus();
    }
  }

  /**
   * Routes landing and navigation clicks to the view they open.
   *
   * @param appEvent - Context-dispatched click event.
   * @param onOpen - Callback that opens an article view.
   * @returns Nothing.
   */
  public handleLandingEvent(appEvent: AppEvent, onOpen: (view: ArticleView) => void): void {
    if (appEvent.type === 'keydown') {
      const keyboardEvent = appEvent.event as KeyboardEvent;

      if (keyboardEvent.key === 'Escape' && document.body.classList.contains('menu-open')) {
        keyboardEvent.preventDefault();
        this.closeMobileMenu(true);
      }

      return;
    }

    if (appEvent.type !== 'click') {
      return;
    }

    if (isElementTarget(appEvent.target)) {
      const menuToggle = appEvent.target.closest<HTMLButtonElement>('#menu-toggle');

      if (menuToggle) {
        appEvent.event.preventDefault();
        const isOpen = document.body.classList.toggle('menu-open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
        document.getElementById('mobile-menu')?.setAttribute('aria-hidden', String(!isOpen));
        if (isOpen) {
          window.setTimeout((): void => {
            document.querySelector<HTMLElement>('.mobile-menu-list button')?.focus();
          }, 180);
        }
        return;
      }

      if (appEvent.target.closest('#mobile-menu [data-view]')) {
        this.closeMobileMenu();
      }
    }

    const view = this.resolveTriggerView(appEvent.target);

    if (view) {
      appEvent.event.preventDefault();
      onOpen(view);
    }
  }

  /**
   * Handles clicks and keys inside rendered article panels.
   *
   * @param appEvent - Context-dispatched event.
   * @param onClose - Callback invoked when the panel should close.
   * @returns Nothing.
   */
  public handleArticleEvent(appEvent: AppEvent, onClose: () => void): void {
    if (appEvent.type === 'keydown') {
      const keyboardEvent = appEvent.event as KeyboardEvent;

      if (keyboardEvent.key === 'Escape') {
        keyboardEvent.preventDefault();
        onClose();
        return;
      }

      if (keyboardEvent.key === 'Tab') {
        const focusable = Array.from(
          this.elements.articleTarget.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((element) => !element.hidden && element.getAttribute('aria-hidden') !== 'true');

        if (focusable.length) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];

          if (keyboardEvent.shiftKey && document.activeElement === first) {
            keyboardEvent.preventDefault();
            last.focus();
          } else if (!keyboardEvent.shiftKey && document.activeElement === last) {
            keyboardEvent.preventDefault();
            first.focus();
          }
        }
      }

      return;
    }

    if (appEvent.type !== 'click' || !isElementTarget(appEvent.target)) {
      return;
    }

    if (appEvent.target.closest('#close')) {
      appEvent.event.preventDefault();
      onClose();
      return;
    }

    const copyButton = appEvent.target.closest<HTMLButtonElement>('#copy-email');

    if (copyButton) {
      appEvent.event.preventDefault();
      this.copyEmail(copyButton);
      return;
    }

    const serviceToggle = appEvent.target.closest<HTMLButtonElement>('.service-toggle');

    if (serviceToggle) {
      appEvent.event.preventDefault();
      this.toggleService(serviceToggle);
    }
  }

  /**
   * Resolves which article view a clicked element asks to open.
   * Supports the static navigation buttons and any element with `data-view`.
   *
   * @param target - Click target.
   * @returns The requested view, or `null` when the click is not a trigger.
   */
  public resolveTriggerView(target: EventTarget | null): ArticleView | null {
    const { elements } = this;

    if (hitsElement(target, elements.openCtaButton) || hitsElement(target, elements.experienceButton)) {
      return 'experience';
    }

    if (hitsElement(target, elements.workWithMeButton)) {
      return 'contact';
    }

    if (hitsElement(target, elements.servicesButton)) {
      return 'services';
    }

    if (hitsElement(target, elements.aboutMeButton)) {
      return 'about-me';
    }

    if (hitsElement(target, elements.socialMediaButton)) {
      return 'social-media';
    }

    if (hitsElement(target, elements.termsButton)) {
      return 'terms';
    }

    if (hitsElement(target, elements.privacyButton)) {
      return 'privacy';
    }

    if (isElementTarget(target)) {
      const trigger = target.closest<HTMLElement>('[data-view], #get-in-touch-cta, #services-contact-cta');

      if (trigger) {
        const requested = trigger.dataset.view ?? 'contact';

        return isArticleView(requested) ? requested : null;
      }
    }

    return null;
  }

  /**
   * Copies the contact email and shows a short confirmation on the button.
   *
   * @param button - Copy button that was activated.
   * @returns Nothing.
   */
  private copyEmail(button: HTMLButtonElement): void {
    const label = button.querySelector<HTMLElement>('.label');
    const showCopied = (): void => {
      button.classList.add('copied');

      if (label) {
        label.textContent = 'Copied';
      }

      window.clearTimeout(this.copyResetId);
      this.copyResetId = window.setTimeout((): void => {
        button.classList.remove('copied');

        if (label) {
          label.textContent = 'Copy';
        }
      }, 2000);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(CONTACT_EMAIL).then(showCopied).catch((): void => {
        this.copyEmailFallback(button, showCopied);
      });
      return;
    }

    this.copyEmailFallback(button, showCopied);
  }

  /**
   * Provides a clipboard fallback for browsers that do not expose the async Clipboard API.
   */
  private copyEmailFallback(button: HTMLButtonElement, showCopied: () => void): void {
    const input = document.createElement('textarea');
    input.value = CONTACT_EMAIL;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();

    try {
      if (document.execCommand('copy')) {
        showCopied();
      }
    } finally {
      input.remove();
      button.focus();
    }
  }

  /**
   * Expands or collapses one service row.
   *
   * @param toggle - Service row button.
   * @returns Nothing.
   */
  private toggleService(toggle: HTMLButtonElement): void {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    const detailId = toggle.getAttribute('aria-controls');
    const detail = detailId ? document.getElementById(detailId) : null;

    toggle.setAttribute('aria-expanded', String(!expanded));

    if (detail) {
      detail.hidden = expanded;
    }
  }

  /**
   * Removes active styling from all navigation buttons.
   *
   * @returns Nothing.
   */
  private clearActiveButtons(): void {
    this.elements.navigationButtons.forEach((button) => {
      button.removeAttribute('aria-current');

      const parent = button.parentElement;

      if (parent && parent.classList.contains('active')) {
        parent.classList.remove('active');
      }
    });
  }

  /**
   * Resolves the navigation button associated with an article view.
   *
   * @param view - Article view to map to navigation.
   * @returns Matching navigation button when one exists; otherwise `null`.
   */
  private getActiveButton(view: ArticleView): HTMLButtonElement | null {
    switch (view) {
      case 'about-me':
        return this.elements.aboutMeButton;
      case 'experience':
        return this.elements.experienceButton;
      case 'services':
        return this.elements.servicesButton;
      case 'social-media':
        return this.elements.socialMediaButton;
      default:
        return null;
    }
  }

  /**
   * Dispatches a view name to its specific render function.
   *
   * @param view - Article view to render.
   * @returns Nothing.
   */
  private renderView(view: ArticleView): void {
    switch (view) {
      case 'about-me':
        this.renderAboutMeSection();
        return;
      case 'contact':
        this.renderContactSection();
        return;
      case 'experience':
        this.renderExperienceSection();
        return;
      case 'privacy':
        this.renderLegalSection('privacy');
        return;
      case 'services':
        this.renderServicesSection();
        return;
      case 'social-media':
        this.renderSocialMediaSection();
        return;
      case 'terms':
        this.renderLegalSection('terms');
        return;
    }
  }

  /**
   * Renders the contact article markup.
   *
   * @returns Nothing.
   */
  private renderContactSection(): void {
    this.elements.articleTarget.innerHTML = `
<section class="section contact" role="dialog" aria-modal="true" aria-labelledby="contact-title">
${closeButton('contact')}
<header class="section-head">
  <h2 class="title" id="contact-title">Let's build <em>something</em>.</h2>
  <p class="lede">I'm always open to meaningful projects and technical challenges that create real-world impact.</p>
</header>
<div class="email-card">
  <span class="meta">Email</span>
  <div class="email-line">
    <a class="email" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>
    <button class="copy-button" id="copy-email" type="button" aria-label="Copy email address">${COPY_ICON}<span class="label" aria-live="polite">Copy</span></button>
  </div>
</div>
<div class="detail-grid">
  <div class="column">
    <span class="meta">What to include</span>
    <ul class="bullet-list">
      <li class="bullet-item">A short overview of what you're working on and the problem you're solving.</li>
      <li class="bullet-item">The project or goal, and what stage you're at.</li>
      <li class="bullet-item">The kind of support you're looking for.</li>
      <li class="bullet-item">Any relevant details, timelines or constraints.</li>
    </ul>
  </div>
  <div class="column">
    <span class="meta">What to expect</span>
    <ul class="expect-list">
      <li class="expect-item">
        <span class="icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>
        <div><strong>Response time</strong><p>I aim to respond within 3–5 business days.</p></div>
      </li>
      <li class="expect-item">
        <span class="icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.6-4.1 6.1-.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></span>
        <div><strong>Project fit</strong><p>I focus on technically ambitious, high-impact work.</p></div>
      </li>
      <li class="expect-item">
        <span class="icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 11l3 3 7-7M5 19h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        <div><strong>Collaboration</strong><p>Clear communication, high standards and great execution.</p></div>
      </li>
    </ul>
  </div>
</div>
</section>
`;
  }

  /**
   * Renders the about-me article markup.
   *
   * @returns Nothing.
   */
  private renderAboutMeSection(): void {
    this.elements.articleTarget.innerHTML = `
<section class="section about-me" role="dialog" aria-modal="true" aria-labelledby="about-title">
${closeButton('about me')}
<div class="about-grid">
  <div class="copy">
    <h2 class="title" id="about-title">Hey, I'm Da'Jour.</h2>
    <p class="subtitle">Engineering intelligence from first principles.</p>
    <div class="text">
      <p>I engineer adaptive systems that learn, evolve and perform under real-world constraints. My work combines deep technical rigour with first-principles thinking, building intelligence from the ground up, not from assumptions.</p>
      <p>Before my military service, I worked as a <strong>software engineer at Drexel University</strong> in Philadelphia, designing and building software systems in production. I then enlisted in the <strong>United States Air Force</strong> and served for more than eight years.</p>
      <p>Back in civilian life, I turned that experience into a new chapter, using <strong>more than a decade of software design and engineering</strong> to move into data science. Today my work focuses on <strong>experimental, low-latency, end-to-end meta-learning architectures</strong>: adaptive systems that run efficiently in dynamic environments.</p>
    </div>
    <ul class="facts" aria-label="Background">
      <li><strong>10+</strong><span>Years in software</span></li>
      <li><strong>8+</strong><span>Years US Air Force</span></li>
      <li><strong>C++ / Python</strong><span>Core languages</span></li>
    </ul>
    <button class="btn btn-primary" id="get-in-touch-cta" type="button" data-view="contact"><span>Let's build together</span>${ARROW_ICON}</button>
  </div>
  <div class="media">
    <figure class="photo"><picture><source type="image/webp" srcset="./assets/img/about.webp"><img src="./assets/img/about.jpg" alt="Da'Jour J. Christophe standing outdoors" width="374" height="474" loading="lazy" decoding="async"></picture></figure>
    <blockquote class="quote">
      <p>"I don't follow systems. I design them."</p>
      <cite>Da'Jour J. Christophe</cite>
    </blockquote>
  </div>
</div>
</section>
`;
  }

  /**
   * Renders the services article markup with expandable service rows.
   *
   * @returns Nothing.
   */
  private renderServicesSection(): void {
    const services: ReadonlyArray<{ id: string; name: string; desc: string; points: string[] }> = [
      {
        id: 'system-design',
        name: 'System design',
        desc: 'Designing scalable distributed systems with a focus on reliability, efficiency and long-term adaptability.',
        points: ['Architecture reviews and technical roadmaps', 'Distributed services, queues and schedulers', 'Reliability, observability and scaling plans']
      },
      {
        id: 'machine-learning',
        name: 'Machine learning',
        desc: 'Building and deploying models that extract signals from complex data and improve with real-world feedback.',
        points: ['Model design, training and evaluation', 'Production ML pipelines and deployment', 'Feedback loops that keep models improving']
      },
      {
        id: 'performance-engineering',
        name: 'Performance engineering',
        desc: 'Optimising critical paths, reducing latency and pushing systems to their theoretical limits.',
        points: ['Profiling and latency work in C++ and Python', 'Vector search and data-intensive workloads', 'Benchmarks against clear performance targets']
      }
    ];

    const rows = services.map((service) => `
    <li class="service">
      <button class="service-toggle" type="button" aria-expanded="false" aria-controls="service-${service.id}" aria-label="Learn more about ${service.name}">
        <span class="name">${service.name}</span>
        <span class="desc">${service.desc}<span class="learn-more">Learn more</span></span>
        <span class="icon">${PLUS_ICON}</span>
      </button>
      <div class="service-detail" id="service-${service.id}" hidden>
        <ul>${service.points.map((point) => `<li>${point}</li>`).join('')}</ul>
        <button class="btn btn-ghost" type="button" data-view="contact"><span>Discuss a project</span>${ARROW_ICON}</button>
      </div>
    </li>`).join('');

    this.elements.articleTarget.innerHTML = `
<section class="section services" role="dialog" aria-modal="true" aria-labelledby="services-title">
${closeButton('services')}
<header class="section-head">
  <div class="head-grid">
    <h2 class="title" id="services-title">Technical disciplines.<br>Real-world <em>impact</em>.</h2>
    <p class="lede">I work at the intersection of data, algorithms and performance to build intelligent, scalable systems designed for the long term.</p>
  </div>
</header>
<ul class="service-list">${rows}
</ul>
<div class="cta-band">
  <p>Clear thinking. Complex systems. Measurable results.</p>
  <button class="btn" id="services-contact-cta" type="button" data-view="contact"><span>Let's build something</span>${ARROW_ICON}</button>
</div>
</section>
`;
  }

  /**
   * Renders the social-media article markup. Only profiles with a URL are shown.
   *
   * @returns Nothing.
   */
  private renderSocialMediaSection(): void {
    const cards = SOCIAL_PROFILES.filter((profile) => profile.url).map((profile) => `
    <li>
      <a class="social-link" href="${profile.url}" target="_blank" rel="noopener noreferrer" aria-label="${profile.name} profile (opens in a new tab)">
        <span class="icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${profile.icon}</svg></span>
        <span><span class="name">${profile.name}</span><span class="handle">${profile.handle}</span></span>
        <svg class="arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </a>
    </li>`).join('');

    this.elements.articleTarget.innerHTML = `
<section class="section social-media" role="dialog" aria-modal="true" aria-labelledby="social-title">
${closeButton('social media')}
<header class="section-head">
  <h2 class="title" id="social-title">Connect <em>with me</em>.</h2>
  <p class="lede">A few places I share ideas, build in public and connect with the community.</p>
</header>
<ul class="social-grid">${cards}
    <li>
      <a class="social-link" href="mailto:${CONTACT_EMAIL}" aria-label="Email ${CONTACT_EMAIL}">
        <span class="icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 7l9 6 9-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></span>
        <span><span class="name">Email</span><span class="handle">${CONTACT_EMAIL}</span></span>
        <svg class="arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </a>
    </li>
</ul>
</section>
`;
  }

  /**
   * Renders the project spotlight/experience article markup.
   *
   * @returns Nothing.
   */
  private renderExperienceSection(): void {
    this.elements.articleTarget.innerHTML = `
<section class="section experience" role="dialog" aria-modal="true" aria-labelledby="experience-title">
${closeButton('experience')}
<header class="section-head">
  <span class="eyebrow">Case study</span>
</header>
<article class="case">
  <figure class="visual">
    <picture><source type="image/webp" srcset="./assets/img/bikes-640.webp 640w, ./assets/img/bikes.webp 1000w" sizes="(min-width: 62rem) 50vw, 100vw"><img src="./assets/img/bikes.jpg" alt="Rows of docked bicycles in the Philadelphia bike share network" width="1000" height="750" loading="lazy" decoding="async"></picture>
    <figcaption>Philadelphia, 2026</figcaption>
  </figure>
  <div class="copy">
    <h2 class="name" id="experience-title">Cycle Philly</h2>
    <h3 class="subhero">An exploration of Philadelphia's bike share network</h3>
    <p class="text">A data-driven exploration of Philadelphia's bike share ecosystem. I analysed usage patterns, station performance and infrastructure gaps to uncover insights that can drive smarter expansion and improve the rider experience.</p>
    <p class="text">The result is an interactive system that turns complex mobility data into clear, actionable decisions for a more connected city.</p>
    <ul class="tags" aria-label="Focus areas"><li>Data analysis</li><li>Urban mobility</li><li>Visualisation</li></ul>
    <div class="actions">
      <button class="btn btn-primary" type="button" data-view="contact"><span>Discuss a similar project</span>${ARROW_ICON}</button>
    </div>
  </div>
</article>
<section class="experience-timeline" aria-labelledby="career-title">
  <header class="timeline-head">
    <span class="meta">Experience</span>
    <h3 class="title" id="career-title">A decade of systems thinking.</h3>
  </header>
  <ol class="timeline-list">
    <li class="timeline-item">
      <div><strong>United States Air Force</strong><span>Enlisted service, 8+ years</span></div>
      <p>Built discipline, technical judgment and the ability to operate in demanding, real-world environments.</p>
    </li>
    <li class="timeline-item">
      <div><strong>Drexel University</strong><span>Software Engineer</span></div>
      <p>Designed and built software systems in production before moving into advanced machine learning work.</p>
    </li>
  </ol>
</section>
</section>
`;
  }

  /**
   * Renders a legal article panel.
   *
   * @param kind - Legal document to render.
   * @returns Nothing.
   */
  private renderLegalSection(kind: 'terms' | 'privacy'): void {
    const isTerms = kind === 'terms';
    const title = isTerms ? 'Terms of Service' : 'Privacy Policy';
    const updated = 'Last updated: April 8, 2026';
    const intro = isTerms
      ? 'These terms govern use of this site, project inquiries, and any collaboration that may follow. They are written to set expectations clearly and keep communication straightforward.'
      : 'This policy explains what information may be collected through this site, how it is used, and the principles that guide how contact and inquiry information is handled.';
    const blocks: ReadonlyArray<[string, string]> = isTerms
      ? [
        ['Use of this site', 'This site is intended to present professional work, services, and ways to get in touch.'],
        ['Project inquiries', 'Submitting a message or inquiry does not create a client relationship, partnership, or guarantee of availability.'],
        ['Intellectual property', 'Unless otherwise noted, the content, writing, visuals, and project materials presented here remain the property of their respective owner.'],
        ['No warranty', 'This site and its contents are provided as-is for general information.']
      ]
      : [
        ['Information you provide', 'If you choose to make contact, information such as your name, email address, organization, and message details may be received solely for the purpose of reviewing and responding to your inquiry.'],
        ['How information is used', 'Contact information is used to reply to inquiries, evaluate project fit, and continue relevant conversations.'],
        ['Retention and security', 'Reasonable care is taken to handle inquiry information responsibly and retain it only as long as needed.'],
        ['Third-party services', 'External links and embedded services may have their own privacy practices.']
      ];

    this.elements.articleTarget.innerHTML = `
<section class="section legal" role="dialog" aria-modal="true" aria-labelledby="legal-title">
${closeButton(title)}
<header class="section-head">
  <h2 class="title" id="legal-title">${title}</h2>
  <span class="updated">${updated}</span>
  <p class="lede">${intro}</p>
</header>
<div class="content">
  ${blocks.map(([heading, body]) => `<div class="legal-block"><h3>${heading}</h3><p>${body}</p></div>`).join('')}
</div>
<p class="footer-note">For questions about these policies, email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
</section>
`;
  }
}
