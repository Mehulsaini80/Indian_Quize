class ConfettiEngine {
  constructor() {
    this.canvas = document.getElementById('confetti-canvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.particles = [];
    this.running = false;
    this.animId = null;
    if (this.canvas) this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  createParticle() {
    const colors = ['#FFD700', '#FF6B35', '#9B59B6', '#3498DB', '#E74C3C', '#2ECC71', '#F39C12', '#fff'];
    return {
      x: Math.random() * window.innerWidth,
      y: -10,
      r: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 3 + 2,
      rot: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 5,
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
      opacity: 1,
      gravity: 0.05
    };
  }

  launch(count = 150) {
    if (!this.canvas || !this.ctx) return;
    this.running = true;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        this.particles.push(this.createParticle());
      }, Math.random() * 1000);
    }
    this.animate();
    setTimeout(() => this.stop(), 5000);
  }

  animate() {
    if (!this.running) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.particles = this.particles.filter(p => p.opacity > 0.05);

    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rot += p.rotSpeed;
      if (p.y > window.innerHeight * 0.7) p.opacity -= 0.02;

      this.ctx.save();
      this.ctx.globalAlpha = p.opacity;
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rot * Math.PI) / 180);
      this.ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        this.ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      } else {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();
    }

    this.animId = requestAnimationFrame(() => this.animate());
  }

  stop() {
    this.running = false;
    if (this.animId) cancelAnimationFrame(this.animId);
    if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.particles = [];
  }
}

window.confettiEngine = null;
document.addEventListener('DOMContentLoaded', () => {
  window.confettiEngine = new ConfettiEngine();
});