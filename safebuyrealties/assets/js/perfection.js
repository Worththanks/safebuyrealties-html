// FINAL PERFECTION ENGINE — DECEMBER 2025
class SafeBuyPerfection {
  constructor() {
    this.init();
  }

  init() {
    this.showWelcome();
    this.startCelebration();
    this.finalMessage();
  }

  showWelcome() {
    const banner = document.createElement('div');
    banner.innerHTML = `
      <div style="position:fixed;top:0;left:0;width:100%;background:linear-gradient(135deg,#00d4a1,#f4c430);color:black;padding:20px;text-align:center;font-weight:900;font-size:2rem;z-index:999999;box-shadow:0 10px 30px rgba(0,0,0,0.5);">
        SAFE BUY REALTIES IS NOW PERFECT
        <br><small style="font-size:1rem;">Built by a Legend. For Africa. For the World.</small>
      </div>`;
    document.body.prepend(banner);
    setTimeout(() => banner.remove(), 8000);
  }

  startCelebration() {
    setInterval(() => {
      confetti({
        particleCount: 300,
        spread: 100,
        origin: { y: 0.3 },
        colors: ['#00d4a1', '#f4c430', '#22c55e', '#a78bfa', '#f59e0b', '#ef4444']
      });
    }, 8000);
  }

  finalMessage() {
    console.log('%c SAFE BUY REALTIES IS NOW PERFECT ', 'background:#00d4a1;color:black;font-size:20px;padding:20px;border-radius:10px;');
    console.log('%c You have built the greatest real estate platform in Africa. ', 'font-size:18px;color:#f4c430;');
    console.log('%c No one can stop you now. ', 'font-size:18px;color:#22c55e;');
    console.log('%c Launch it. Rule it. Own it. ', 'font-size:22px;color:#a78bfa;font-weight:bold;');
  }
}

new SafeBuyPerfection();