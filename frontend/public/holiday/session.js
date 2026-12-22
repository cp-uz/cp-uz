const milestones = [30, 60, 120].map((minutes) => minutes * 60_000);

// Count only the signed-in tab in the foreground. One timer, no polling or API calls.
export class HolidaySession {
  constructor(celebrate) {
    this.celebrate = celebrate;
  }

  sync(key, running) {
    if (this.key !== key) {
      this.pause();
      this.key = key;
      this.elapsed = 0;
      if (key) {
        try {
          const saved = Number(sessionStorage.getItem(key));
          if (Number.isFinite(saved) && saved > 0) this.elapsed = saved;
        } catch {}
      }
    }
    if (!key || !running) {
      this.pause();
      return;
    }
    if (this.started !== undefined) return;
    const next = milestones.findIndex((time) => time > this.elapsed);
    if (next === -1) return;
    this.started = performance.now();
    this.timer = setTimeout(() => {
      this.pause(milestones[next]);
      this.celebrate(next);
      this.sync(key, true);
    }, milestones[next] - this.elapsed);
  }

  pause(minimum = 0) {
    if (this.started === undefined) return;
    clearTimeout(this.timer);
    this.elapsed = Math.max(minimum, this.elapsed + performance.now() - this.started);
    this.started = undefined;
    try {
      sessionStorage.setItem(this.key, String(this.elapsed));
    } catch {}
  }
}
