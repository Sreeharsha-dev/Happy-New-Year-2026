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

// Ignite & Charge Elements
const chargeFill = document.getElementById('charge-fill');
const chargeFeedback = document.getElementById('charge-feedback');
let isCharging = false;
let chargeLevel = 0;
let chargeInterval;

// Typing Challenge Elements
const btnStartWish = document.getElementById('btn-start-wish');
const btnSubmitWish = document.getElementById('btn-submit-wish');
const wishInput = document.getElementById('wish-input');
const wishTimerEl = document.getElementById('wish-timer');
const wishStatus = document.getElementById('wish-status');
let wishTimerInterval;
let timeLeft = 15;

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
let recipientName = "Friend";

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

// Ignite Button - Hold to Charge Logic
function startCharging(e) {
    e.preventDefault(); // Prevent text selection/scrolling
    if (isCharging) return;

    isCharging = true;
    chargeLevel = 0;
    chargeFill.style.width = '0%';
    chargeFill.style.background = 'linear-gradient(90deg, #ff6b6b, #ffd93d, #6bcb77)';
    chargeFeedback.textContent = "Charging...";
    chargeFeedback.className = "charge-feedback";

    chargeInterval = setInterval(() => {
        chargeLevel += 2; // Charge speed
        if (chargeLevel > 100) chargeLevel = 100;

        chargeFill.style.width = `${chargeLevel}%`;

        // Visual feedback based on level
        if (chargeLevel > 85) {
            chargeFill.style.background = '#ff0000'; // Danger zone
            chargeFeedback.textContent = "TOO MUCH!";
            chargeFeedback.style.color = "#ff6b6b";
        } else if (chargeLevel > 70) {
            chargeFill.style.background = '#6bcb77'; // Perfect zone
            chargeFeedback.textContent = "PERFECT!";
            chargeFeedback.style.color = "#6bcb77";
        } else if (chargeLevel > 30) {
            chargeFeedback.textContent = "Good...";
            chargeFeedback.style.color = "#ffd93d";
        }

    }, 30);
}

function stopCharging(e) {
    e.preventDefault();
    if (!isCharging) return;

    isCharging = false;
    clearInterval(chargeInterval);

    // Evaluate Charge
    if (chargeLevel > 85) {
        // Overcharged
        chargeFeedback.textContent = "OVERLOAD! 💥 Try again!";
        chargeFeedback.className = "charge-feedback shake";
        createExplosion(window.innerWidth / 2, window.innerHeight / 2, 'red');
        setTimeout(() => {
            chargeFill.style.width = '0%';
            chargeFeedback.textContent = "";
        }, 1500);
    } else if (chargeLevel >= 70) {
        // Perfect
        chargeFeedback.textContent = "PERFECT IGNITION! 🚀";
        intensifyFireworks();
        launchConfetti();
        setTimeout(() => {
            showPage(6); // Go to Typing Challenge (Page 6.5 in HTML structure, index 6 in JS logic if we count correctly)
            // Wait, let's check page indices.
            // 0: Landing, 1: Greeting, 2: Goals, 3: Music, 4: Messages, 5: Countdown, 6: Wish, 7: Note, 8: Final
        }, 1000);
    } else if (chargeLevel >= 30) {
        // Good
        chargeFeedback.textContent = "Ignition Successful! ✨";
        launchFirework();
        setTimeout(() => {
            showPage(6); // Go to Typing Challenge
        }, 1000);
    } else {
        // Too Weak
        chargeFeedback.textContent = "Too weak... Hold longer! 🔋";
        setTimeout(() => {
            chargeFill.style.width = '0%';
            chargeFeedback.textContent = "";
        }, 1500);
    }
}

btnIgnite.addEventListener('mousedown', startCharging);
btnIgnite.addEventListener('touchstart', startCharging);
btnIgnite.addEventListener('mouseup', stopCharging);
btnIgnite.addEventListener('mouseleave', stopCharging);
btnIgnite.addEventListener('touchend', stopCharging);

// Typing Challenge Logic
btnStartWish.addEventListener('click', () => {
    btnStartWish.style.display = 'none';
    wishInput.disabled = false;
    wishInput.focus();
    btnSubmitWish.style.display = 'inline-block';
    timeLeft = 15;
    wishTimerEl.textContent = timeLeft;
    wishStatus.textContent = "Go! Type your wish!";

    wishTimerInterval = setInterval(() => {
        timeLeft--;
        wishTimerEl.textContent = timeLeft;

        if (timeLeft <= 5) {
            wishTimerEl.style.color = '#ff0000';
            wishTimerEl.classList.add('pulse-red');
        }

        if (timeLeft <= 0) {
            clearInterval(wishTimerInterval);
            checkWish();
        }
    }, 1000);
});

btnSubmitWish.addEventListener('click', () => {
    clearInterval(wishTimerInterval);
    checkWish();
});

function checkWish() {
    if (wishInput.value.trim().length > 3) {
        wishStatus.textContent = "Wish Locked In! 🌟";
        wishInput.disabled = true;
        launchConfetti();
        setTimeout(() => {
            showPage(7); // Go to Personal Note
        }, 1500);
    } else {
        wishStatus.textContent = "Too short! Type a real wish! 📝";
        wishInput.classList.add('shake');
        setTimeout(() => wishInput.classList.remove('shake'), 500);
        // Reset to try again
        setTimeout(() => {
            btnStartWish.style.display = 'inline-block';
            btnSubmitWish.style.display = 'none';
            wishInput.disabled = true;
            wishTimerEl.textContent = "15";
            wishTimerEl.style.color = "#ff6b6b";
            wishTimerEl.classList.remove('pulse-red');
        }, 1500);
    }
}

btnSeal.addEventListener('click', () => {
    showPage(8); // Final page
    launchConfetti();
    intensifyFireworks();
    stopSpotify();
});

btnRestart.addEventListener('click', () => {
    showPage(0);
    stopFireworks();
    clearConfetti();
    resetSpotify();
    // Reset interactive states
    chargeFill.style.width = '0%';
    chargeFeedback.textContent = "";
    wishInput.value = "";
    wishInput.disabled = true;
    btnStartWish.style.display = 'inline-block';
    btnSubmitWish.style.display = 'none';
    wishStatus.textContent = "";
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

function launchFirework(targetX, targetY) {
    const x = targetX || Math.random() * fireworksCanvas.width;
    const y = fireworksCanvas.height;
    const tY = targetY || Math.random() * (fireworksCanvas.height * 0.5) + fireworksCanvas.height * 0.1;
    const color = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
    fireworks.push(new Firework(x, y, tY, color));
}

function createExplosion(x, y, color) {
    // Immediate explosion for feedback
    const fw = new Firework(x, y, y, color || 'rgba(255,255,255,1)');
    fw.exploded = true;
    fw.explode();
    fireworks.push(fw);
}

// Smart Fireworks: Click to launch
fireworksCanvas.addEventListener('mousedown', (e) => {
    launchFirework(e.clientX, e.clientY);
});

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
        recipientName = decodeURIComponent(name);
        document.getElementById('recipient-name').textContent = recipientName;
    }
}
getNameFromURL();

// ===== Keyboard Navigation =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') {
        // Updated buttons array for new flow
        const buttons = [btnStart, btnContinue1, btnLetsGo, btnNextMusic, btnNextMessages, null, null, btnSeal];
        // Note: Ignite and Wish pages require interaction, so we skip auto-nav for them or handle carefully
        if (currentPage < buttons.length && buttons[currentPage]) {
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
            const buttons = [btnStart, btnContinue1, btnLetsGo, btnNextMusic, btnNextMessages, null, null, btnSeal];
            if (currentPage < buttons.length && buttons[currentPage]) {
                buttons[currentPage].click();
            }
        }
    }
}

// ===== Easter Egg: Double click for extra fireworks =====
document.addEventListener('dblclick', (e) => {
    // Launch at click position
    for (let i = 0; i < 5; i++) {
        setTimeout(() => launchFirework(e.clientX, e.clientY), i * 100);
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
