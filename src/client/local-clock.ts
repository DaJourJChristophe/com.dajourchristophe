/**
 * Keeps the hero's "Alamogordo hh:mm" readout on Da'Jour's local time
 * (America/Denver), so visitors in other time zones know when to expect a reply.
 */
export class LocalClock {
  private readonly element: HTMLTimeElement | null;
  private readonly timeZone = 'America/Denver';
  private timer = 0;

  constructor(elementId = 'hero-clock') {
    this.element = document.getElementById(elementId) as HTMLTimeElement | null;
  }

  /**
   * Renders the time now and then on every minute boundary.
   *
   * @returns Nothing.
   */
  public start(): void {
    if (!this.element) {
      return;
    }

    this.render();
    const msToNextMinute = 60000 - (Date.now() % 60000);

    window.setTimeout((): void => {
      this.render();
      this.timer = window.setInterval((): void => this.render(), 60000);
    }, msToNextMinute);
  }

  /**
   * Stops the minute ticker.
   *
   * @returns Nothing.
   */
  public stop(): void {
    window.clearInterval(this.timer);
  }

  private render(): void {
    if (!this.element) {
      return;
    }

    const now = new Date();
    const time = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: this.timeZone,
      timeZoneName: 'short'
    }).format(now);

    this.element.textContent = time;
    this.element.dateTime = now.toISOString();
  }
}
