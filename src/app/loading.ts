/** The card in the middle until the map is there. It's in index.html, so it shows before any script has arrived. */
export class Loading {
  private el = document.querySelector<HTMLElement>('#loading');
  private bar = this.el?.querySelector<HTMLElement>('[role=progressbar]');
  private part = 0; private most = 0; private done!: () => void;
  /** once the first view is all there */ readonly gone = new Promise<void>((f) => { this.done = f; });
  constructor() {
    this.at(0.1);
    // whatever goes wrong before the first view is there leaves no map at all
    addEventListener('error', this.fail); addEventListener('unhandledrejection', this.fail);
  }
  at(part: number) {
    if (!this.bar || part <= this.part) return;
    this.part = part;
    this.bar.style.setProperty('--part', `${(part * 100).toFixed(1)}%`);
    this.bar.setAttribute('aria-valuenow', String(Math.round(part * 100)));
  }
  /** `missing`: tiles the view still waits for. Gone once it has had them all. */
  tiles(missing: number) {
    if (!this.el) return;
    this.most = Math.max(this.most, missing);
    if (missing) { this.at(0.7 + 0.3 * (1 - missing / this.most)); return; }
    this.el.remove(); this.el = null; this.done();
    delete document.documentElement.dataset.loading;
    removeEventListener('error', this.fail); removeEventListener('unhandledrejection', this.fail);
  }
  private fail = () => {
    if (!this.el) return;
    this.el.querySelector('p')!.textContent = 'The map didn’t load';
    this.bar!.hidden = true;
    const again = this.el.querySelector('button')!;
    again.hidden = false; again.onclick = () => location.reload();
  };
}
