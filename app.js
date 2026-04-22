const cities = [
    {
        name: "SEOUL",
        timezone: "Asia/Seoul",
        weather: "CLEAR SKY, 18°C",
        desc: "A DYNAMIC METROPOLIS WHERE ANCIENT PALACES MEET METICULOUSLY DESIGNED MODERN SKYSCRAPERS, BLENDING TRADITION WITH CUTTING-EDGE INNOVATION."
    },
    {
        name: "NEW YORK",
        timezone: "America/New_York",
        weather: "CLOUDY, 12°C",
        desc: "THE CITY THAT NEVER SLEEPS, A GLOBAL HUB OF CULTURE, FINANCE, AND FASHION, DEFINED BY ITS ICONIC SKYLINE AND RELENTLESS ENERGY."
    },
    {
        name: "LONDON",
        timezone: "Europe/London",
        weather: "LIGHT RAIN, 9°C",
        desc: "A HISTORIC CAPITAL STEEPED IN ROYAL TRADITION, WHERE CENTURIES-OLD LANDMARKS STAND ALONGSIDE VIBRANT CONTEMPORARY ART AND COMMERCE."
    },
    {
        name: "TOKYO",
        timezone: "Asia/Tokyo",
        weather: "SUNNY, 22°C",
        desc: "THE BUSTLING CAPITAL OF JAPAN, KNOWN FOR ITS NEON-LIT STREETS, HISTORIC SHRINES, AND A SEAMLESS MIX OF ULTRA-MODERN AND TRADITIONAL."
    },
    {
        name: "PARIS",
        timezone: "Europe/Paris",
        weather: "PARTLY CLOUDY, 14°C",
        desc: "THE CITY OF LIGHT, RENOWNED WORLDWIDE FOR ITS ROMANTIC AMBIANCE, EXQUISITE CUISINE, HAUTE COUTURE, AND UNPARALLELED ART MUSEUMS."
    }
];

let currentCityIndex = 0;

const cityDescEl = document.getElementById('city-desc');
const weatherInfoEl = document.getElementById('weather-info');
const timeDisplayEl = document.getElementById('time-display');
const dateInfoEl = document.getElementById('date-info');
const yearInfoEl = document.getElementById('year-info');
const posterEl = document.querySelector('.poster');

// Canvas setup
const canvas = document.getElementById('city-canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
let particles = [];
let targetPositions = [];

function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    updateCityText();
}

window.addEventListener('resize', resizeCanvas);

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.tx = x;
        this.ty = y;
        this.vx = (Math.random() - 0.5) * 50;
        this.vy = (Math.random() - 0.5) * 50;
        this.size = Math.random() * 2.5 + 1.5;
        this.friction = 0.86;
        this.ease = 0.04 + Math.random() * 0.05;
        this.active = true;
        this.alpha = 1;
    }

    update() {
        if (this.active) {
            const dx = this.tx - this.x;
            const dy = this.ty - this.y;
            this.vx += dx * this.ease;
            this.vy += dy * this.ease;
            this.vx *= this.friction;
            this.vy *= this.friction;
            this.x += this.vx;
            this.y += this.vy;
            this.alpha = Math.min(1, this.alpha + 0.05);
        } else {
            this.x += this.vx;
            this.y += this.vy;
            this.alpha -= 0.02;
        }
    }

    draw(context) {
        if (this.alpha <= 0) return;
        context.globalAlpha = this.alpha;
        context.fillStyle = '#111';
        context.beginPath();
        context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        context.fill();
    }
}

function updateCityText() {
    const city = cities[currentCityIndex];
    const text = city.name;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    const offCanvas = document.createElement('canvas');
    const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
    offCanvas.width = w;
    offCanvas.height = h;

    let fontSize = window.innerWidth * 0.28;
    fontSize = Math.max(160, Math.min(fontSize, 400));
    
    offCtx.font = `900 ${fontSize}px "Bebas Neue", sans-serif`;
    offCtx.textAlign = 'center';
    offCtx.textBaseline = 'middle';
    
    offCtx.fillStyle = '#111';
    offCtx.fillText(text, w / 2, h / 2 + (fontSize * 0.05));
    offCtx.lineWidth = 4;
    offCtx.strokeStyle = '#111';
    offCtx.strokeText(text, w / 2, h / 2 + (fontSize * 0.05));

    const imageData = offCtx.getImageData(0, 0, w, h);
    const data = imageData.data;
    
    targetPositions = [];
    const step = 5; // Pixel gap between particles
    
    for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
            const index = (y * w + x) * 4;
            const alpha = data[index + 3];
            if (alpha > 128) {
                targetPositions.push({ x, y });
            }
        }
    }
    
    // Shuffle targets to prevent predictable linear formation
    targetPositions.sort(() => Math.random() - 0.5);
    
    // Shatter current particles
    particles.forEach(p => {
        p.vx = (Math.random() - 0.5) * 60;
        p.vy = (Math.random() - 0.5) * 60;
    });

    for (let i = 0; i < targetPositions.length; i++) {
        if (particles[i]) {
            particles[i].tx = targetPositions[i].x;
            particles[i].ty = targetPositions[i].y;
            particles[i].active = true;
        } else {
            const p = new Particle(w / 2, h / 2);
            p.tx = targetPositions[i].x;
            p.ty = targetPositions[i].y;
            particles.push(p);
        }
    }
    
    for (let i = targetPositions.length; i < particles.length; i++) {
        particles[i].active = false;
        particles[i].vx = (Math.random() - 0.5) * 30;
        particles[i].vy = (Math.random() - 0.5) * 30;
    }
}

function animate() {
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    
    particles = particles.filter(p => p.active || p.alpha > 0);
    particles.forEach(p => {
        p.update();
        p.draw(ctx);
    });
    
    requestAnimationFrame(animate);
}

function updateClock() {
    const city = cities[currentCityIndex];
    const now = new Date();
    
    const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: city.timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    
    const parts = formatter.formatToParts(now);
    let hour = '00';
    let minute = '00';
    
    for (const part of parts) {
        if (part.type === 'hour') hour = part.value;
        if (part.type === 'minute') minute = part.value;
    }
    
    const month = new Intl.DateTimeFormat('en-US', { timeZone: city.timezone, month: 'numeric' }).format(now);
    const day = new Intl.DateTimeFormat('en-US', { timeZone: city.timezone, day: 'numeric' }).format(now);
    
    timeDisplayEl.innerHTML = `${month}.${day} - ${hour}:${minute}`;

    const optionsDate = { timeZone: city.timezone, weekday: 'long' };
    const optionsYear = { timeZone: city.timezone, year: 'numeric' };
    
    dateInfoEl.innerText = new Intl.DateTimeFormat('en-US', optionsDate).format(now).toUpperCase();
    yearInfoEl.innerText = new Intl.DateTimeFormat('en-US', optionsYear).format(now);
}

function updateCity() {
    const city = cities[currentCityIndex];
    
    updateCityText();
    
    cityDescEl.style.opacity = 0;
    weatherInfoEl.style.opacity = 0;
    
    setTimeout(() => {
        cityDescEl.innerText = city.desc;
        weatherInfoEl.innerText = `${city.weather}`;
        cityDescEl.style.opacity = 1;
        weatherInfoEl.style.opacity = 1;
        updateClock();
    }, 300);
}

// Wait for custom fonts to load before drawing on canvas
document.fonts.ready.then(() => {
    resizeCanvas();
    animate();
    updateCity();
    setInterval(updateClock, 1000);
    
    setInterval(() => {
        currentCityIndex = (currentCityIndex + 1) % cities.length;
        updateCity();
    }, 5000);
});

posterEl.addEventListener('click', () => {
    currentCityIndex = (currentCityIndex + 1) % cities.length;
    updateCity();
});
