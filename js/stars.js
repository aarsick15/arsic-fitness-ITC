
const fields = Array.from(document.querySelectorAll(".banner-stars"));
const visibleFields = new Set(fields);
const trail = document.getElementById("cursor-stars");
const toggle = document.getElementById("motion-toggle");
const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
let paused = preference.matches;
try {
    paused = paused || sessionStorage.getItem("starsPaused") === "yes";
} catch { }
function createSky() {
    return Array.from({length: 95}, () => ({
    x: Math.random() - 0.5,
    y: Math.random() - 0.5,
    depth: 0.15 + Math.random() * 0.85
}));
}
const skies = new Map(fields.map(field => [field, createSky()]));
let sparks = [];
let frame = 0;
let lastTime = 0;
let lastSpark = -100;


function fit(canvas) {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    canvas.getContext("2d").setTransform(scale, 0, 0, scale, 0, 0);
}

function drawSky(field, seconds) {
    const ctx = field.getContext("2d");
    const w = field.clientWidth;
    const h = field.clientHeight;
    ctx.clearRect(0, 0, w, h);
    for (const star of skies.get(field)) {
        star.depth -= seconds * 0.085;
        if (star.depth < 0.09) {
            star.depth = 1;
            star.x = Math.random() - 0.5;
            star.y = Math.random() - 0.5;
        }
        const x = w * (0.58 + star.x / star.depth);
        const y = h * (0.46 + star.y / star.depth);
        ctx.fillStyle = "rgba(250,246,242," + (0.16 + 0.46 * (1-star.depth)) + ")";
        ctx.beginPath();
        ctx.arc(x, y, 0.45 + 1.5 * (1-star.depth), 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawTrail(seconds) {
    const ctx = trail.getContext("2d");
    ctx.clearRect(0, 0, trail.clientWidth, trail.clientHeight);
    for (const spark of sparks) {
        spark.life -= seconds;
        if (spark.life <= 0) continue;
        spark.y += 16 * seconds;
        const r = spark.size * spark.life / 0.45;
        ctx.fillStyle = spark.color;
        ctx.globalAlpha = spark.life / 0.45;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = i * Math.PI / 4;
            const radius = i % 2 === 0 ? r : r * 0.28;
            ctx.lineTo(spark.x + Math.cos(angle)*radius, spark.y + Math.sin(angle)*radius);
        }
        ctx.closePath();
        ctx.fill();
    }
    ctx.globalAlpha = 1;
    sparks = sparks.filter(spark => spark.life > 0);
}

function animate(time) {
    frame = 0;
    const seconds = lastTime ? Math.min((time-lastTime)/1000, 0.05) : 0;
    lastTime = time;
    for (const field of visibleFields) drawSky(field, seconds);
    drawTrail(seconds);
    start();
}
function start() {
    if (!paused && !document.hidden && !frame && (visibleFields.size || sparks.length)) {
        frame = requestAnimationFrame(animate);
    }
}
function refresh() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    sparks = [];
    fit(trail);
    for (const field of fields) { fit(field); drawSky(field, 0); }
    if (toggle) {
        toggle.hidden = false;
        toggle.textContent = paused ? "Play stars" : "Pause stars";
    }
    start();
}
if (toggle) toggle.addEventListener("click", () => {
    paused = !paused;
    try { sessionStorage.setItem("starsPaused", paused ? "yes" : "no"); } catch {}
    refresh();
});
window.addEventListener("pointermove", event => {
    if (paused || event.pointerType !== "mouse" || event.timeStamp-lastSpark < 32) return;
    lastSpark = event.timeStamp;
    sparks.push({x:event.clientX, y:event.clientY, life:0.45, size:4 + Math.random()*3,
        color:Math.random() < 0.5 ? "#f29b88" : "#b95748"});
    start();
});
if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.isIntersecting) visibleFields.add(entry.target);
            else visibleFields.delete(entry.target);
        }
        start();
    });
    for (const field of fields) observer.observe(field);
}
if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(entries => {
        for (const entry of entries) {
            fit(entry.target);
            drawSky(entry.target, 0);
        }
    });
    for (const field of fields) observer.observe(field);
}
preference.addEventListener("change", event => { paused = event.matches; refresh(); });
window.addEventListener("resize", refresh);
document.addEventListener("visibilitychange", refresh);
refresh();
