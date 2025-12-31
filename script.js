// ===== DOM Elements =====
const pages = document.querySelectorAll('.page');
const particlesContainer = document.getElementById('particles-container');
const fireworksCanvas = document.getElementById('fireworks-canvas');
const confettiContainer = document.getElementById('confetti-container');
const ctx = fireworksCanvas.getContext('2d');

// Buttons
const btnStart = document.getElementById('btn-start');
const btnContinue1 = document.getElementById('btn-continue-1');
const btnLetsGo = document.getElementById('btn-letsgo');
const btnNextMusic = document.getElementById('btn-next-music');
const btnNextMessages = document.getElementById('btn-next-messages');
const btnIgnite = document.getElementById('btn-ignite');
const btnSeal = document.getElementById('btn-seal');
const btnRestart = document.getElementById('btn-restart');

// Countdown elements
const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');

// ===== Initialize =====
let currentPage = 0;
let fireworksActive = false;
let fireworks = [];
let particles = [];

// Set canvas size
function resizeCanvas() {
    fireworksCanvas.width = window.innerWidth;
    fireworksCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ===== Page Navigation =====
function showPage(pageIndex) {
    pages.forEach((page, index) => {
        page.classList.remove('active');
        if (index === pageIndex) {
            setTimeout(() => {
                page.classList.add('active');
            }, 100);
        }
    });
    currentPage = pageIndex;
}

// ===== Button Event Listeners =====
btnStart.addEventListener('click', () => {
    showPage(1);
    startFireworks();
});

btnContinue1.addEventListener('click', () => {
    showPage(2);
});

btnLetsGo.addEventListener('click', () => {
    showPage(3);
});

btnNextMusic.addEventListener('click', () => {
    showPage(4);
});

btnNextMessages.addEventListener('click', () => {
    showPage(5);
    startCountdown();
});

btnIgnite.addEventListener('click', () => {
    showPage(6);
    intensifyFireworks();
});

btnSeal.addEventListener('click', () => {
    showPage(7);
    launchConfetti();
    intensifyFireworks();
    stopSpotify();
});

btnRestart.addEventListener('click', () => {
    showPage(0);
    stopFireworks();
    clearConfetti();
    resetSpotify();
});

// ===== Particle System (Snow/Stars) =====
function createParticles() {
    const particleCount = 50;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = (Math.random() * 5 + 5) + 's';
        particle.style.animationDelay = Math.random() * 5 + 's';
        particle.style.width = (Math.random() * 4 + 2) + 'px';
        particle.style.height = particle.style.width;
        particlesContainer.appendChild(particle);
    }
}
createParticles();

// ===== Fireworks System =====
class Firework {
    constructor(x, y, targetY, color) {
        this.x = x;
        this.y = y;
        this.targetY = targetY;
        this.color = color;
        this.speed = Math.random() * 3 + 4;
        this.exploded = false;
        this.particles = [];
        this.trail = [];
    }

    update() {
        if (!this.exploded) {
            this.trail.push({ x: this.x, y: this.y, alpha: 1 });
            if (this.trail.length > 10) this.trail.shift();

            this.y -= this.speed;

            if (this.y <= this.targetY) {
                this.explode();
            }
        } else {
            this.particles.forEach((p, index) => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.05; // gravity
                p.alpha -= 0.015;
                p.size *= 0.98;

                if (p.alpha <= 0) {
                    this.particles.splice(index, 1);
                }
            });
        }

        // Fade trail
        this.trail.forEach(t => {
            t.alpha -= 0.1;
        });
        this.trail = this.trail.filter(t => t.alpha > 0);
    }

    explode() {
        this.exploded = true;
        const particleCount = Math.floor(Math.random() * 50) + 50;

        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 / particleCount) * i;
            const speed = Math.random() * 5 + 2;
            this.particles.push({
                x: this.x,
                y: this.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: this.color,
                alpha: 1,
                size: Math.random() * 3 + 2
            });
        }
    }

    draw() {
        // Draw trail
        this.trail.forEach(t => {
            ctx.beginPath();
            ctx.arc(t.x, t.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${t.alpha})`;
            ctx.fill();
        });

        // Draw rocket
        if (!this.exploded) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        // Draw explosion particles
        this.particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color.replace('1)', `${p.alpha})`);
            ctx.fill();
        });
    }

    isDead() {
        return this.exploded && this.particles.length === 0 && this.trail.length === 0;
    }
}

const fireworkColors = [
    'rgba(255, 215, 0, 1)',    // Gold
    'rgba(255, 107, 157, 1)',   // Pink
    'rgba(102, 126, 234, 1)',   // Purple
    'rgba(0, 212, 255, 1)',     // Cyan
    'rgba(255, 140, 0, 1)',     // Orange
    'rgba(50, 205, 50, 1)',     // Green
    'rgba(255, 99, 71, 1)'      // Tomato
];

function launchFirework() {
    const x = Math.random() * fireworksCanvas.width;
    const y = fireworksCanvas.height;
    const targetY = Math.random() * (fireworksCanvas.height * 0.5) + fireworksCanvas.height * 0.1;
    const color = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
    fireworks.push(new Firework(x, y, targetY, color));
}

let fireworkInterval;
let intensiveFireworkInterval;

function startFireworks() {
    fireworksActive = true;
    fireworkInterval = setInterval(() => {
        if (fireworksActive && Math.random() > 0.5) {
            launchFirework();
        }
    }, 800);
    animateFireworks();
}

function intensifyFireworks() {
    clearInterval(intensiveFireworkInterval);
    intensiveFireworkInterval = setInterval(() => {
        if (fireworksActive) {
            launchFirework();
            launchFirework();
        }
    }, 300);

    setTimeout(() => {
        clearInterval(intensiveFireworkInterval);
    }, 5000);
}

function stopFireworks() {
    fireworksActive = false;
    clearInterval(fireworkInterval);
    clearInterval(intensiveFireworkInterval);
    fireworks = [];
    ctx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
}

function animateFireworks() {
    if (!fireworksActive) return;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);

    fireworks.forEach((firework, index) => {
        firework.update();
        firework.draw();

        if (firework.isDead()) {
            fireworks.splice(index, 1);
        }
    });

    requestAnimationFrame(animateFireworks);
}

// ===== Countdown Timer =====
function startCountdown() {
    const newYear = new Date('January 1, 2026 00:00:00').getTime();

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = newYear - now;

        if (distance < 0) {
            daysEl.textContent = '00';
            hoursEl.textContent = '00';
            minutesEl.textContent = '00';
            secondsEl.textContent = '00';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        daysEl.textContent = String(days).padStart(2, '0');
        hoursEl.textContent = String(hours).padStart(2, '0');
        minutesEl.textContent = String(minutes).padStart(2, '0');
        secondsEl.textContent = String(seconds).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// ===== Confetti System =====
const confettiColors = [
    '#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff',
    '#ff6b9d', '#c44569', '#667eea', '#00d4ff',
    '#ffd700', '#ff8c00', '#9b59b6', '#1abc9c'
];

function createConfetti() {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.backgroundColor = confettiColors[Math.floor(Math.random() * confettiColors.length)];
    confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;

    // Random shapes
    const shapes = ['circle', 'square', 'rectangle'];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];

    if (shape === 'circle') {
        confetti.style.borderRadius = '50%';
    } else if (shape === 'rectangle') {
        confetti.style.width = '6px';
        confetti.style.height = '15px';
    }

    confettiContainer.appendChild(confetti);

    setTimeout(() => {
        confetti.remove();
    }, 4000);
}

function launchConfetti() {
    let count = 0;
    const confettiInterval = setInterval(() => {
        for (let i = 0; i < 5; i++) {
            createConfetti();
        }
        count++;
        if (count > 50) {
            clearInterval(confettiInterval);
        }
    }, 100);
}

function clearConfetti() {
    confettiContainer.innerHTML = '';
}

// ===== Spotify Control =====
function stopSpotify() {
    const spotifyIframe = document.querySelector('.spotify-embed iframe');
    if (spotifyIframe) {
        // Store original src and remove to stop playback
        spotifyIframe.dataset.originalSrc = spotifyIframe.src;
        spotifyIframe.src = '';
    }
}

function resetSpotify() {
    const spotifyIframe = document.querySelector('.spotify-embed iframe');
    if (spotifyIframe && spotifyIframe.dataset.originalSrc) {
        spotifyIframe.src = spotifyIframe.dataset.originalSrc;
    }
}

// ===== URL Parameters for Name =====
function getNameFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const name = urlParams.get('name');
    if (name) {
        document.getElementById('recipient-name').textContent = decodeURIComponent(name);
    }
}
getNameFromURL();

// ===== Keyboard Navigation =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') {
        const buttons = [btnStart, btnContinue1, btnLetsGo, btnNextMusic, btnNextMessages, btnIgnite, btnSeal];
        if (currentPage < buttons.length) {
            buttons[currentPage].click();
        }
    }
});

// ===== Touch swipe support =====
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
});

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Swipe left - go to next page
            const buttons = [btnStart, btnContinue1, btnLetsGo, btnNextMusic, btnNextMessages, btnIgnite, btnSeal];
            if (currentPage < buttons.length) {
                buttons[currentPage].click();
            }
        }
    }
}

// ===== Easter Egg: Double click for extra fireworks =====
document.addEventListener('dblclick', () => {
    for (let i = 0; i < 5; i++) {
        setTimeout(() => launchFirework(), i * 100);
    }
});

// ===== Preload and initialize =====
document.addEventListener('DOMContentLoaded', () => {
    // Add entrance animation to first page
    setTimeout(() => {
        document.querySelector('#page-landing .content-wrapper').style.animation = 'fadeInUp 1s ease-out';
    }, 300);
});

// ===== Add fadeInUp animation =====
const styleSheet = document.createElement('style');
styleSheet.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(styleSheet);

console.log('🎉 Happy New Year! May 2026 bring you joy and success! 🎆');
