const startDate = new Date("2023-11-01T00:00:00");

// 1. Contador de Tempo
function getTogetherTime() {
    const now = new Date();
    const diff = now - startDate;

    return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60)
    };
}

function formatTogetherTime(time) {
    return `${time.days} dias, ${time.hours}h ${time.minutes}m ${time.seconds}s juntos`;
}

function updateCounter() {
    const time = getTogetherTime();

    const counterElement = document.getElementById("time-counter");
    if (counterElement) {
        counterElement.innerText = formatTogetherTime(time);
    }
}
setInterval(updateCounter, 1000);
updateCounter();

// 2. Rotação de Frases
const phrases = [
    "Você é meu lugar favorito.",
    "Nosso amor é infinito.",
    "Meu mundo começa em você.",
    "Para sempre nós.",
    "Meu coração sempre será seu."
];

let phraseIndex = 0;
const phraseContainer = document.getElementById("floating-phrase");

function rotatePhrase() {
    if (!phraseContainer) return;
    phraseContainer.style.opacity = 0;
    setTimeout(() => {
        phraseContainer.innerText = phrases[phraseIndex];
        phraseIndex = (phraseIndex + 1) % phrases.length;
        phraseContainer.style.opacity = 1;
    }, 400);
}
setInterval(rotatePhrase, 5000);
rotatePhrase();

// 3. Controle da Galeria e Sensores
const gallery = document.getElementById("gallery");
const openBtn = document.getElementById("openGallery");
const closeBtn = document.getElementById("closeGallery");
const mainPhoto = document.getElementById("mainPhoto");

async function requestSensorPermission() {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
            await DeviceOrientationEvent.requestPermission();
        } catch (e) {
            console.error("Permissão de sensor negada");
        }
    }
}

if (openBtn) {
    openBtn.onclick = () => {
        gallery.style.display = "flex";
        requestSensorPermission();
    };
}

if (mainPhoto) {
    mainPhoto.onclick = () => {
        gallery.style.display = "flex";
        requestSensorPermission();
    };
}

if (closeBtn) closeBtn.onclick = () => gallery.style.display = "none";

// 4. MOVIMENTO DA FOTO (Suavizado e Centralizado)
function applyRotation(x, y) {
    if (!mainPhoto) return;

    const maxDegree = 10; 
    const rotX = Math.max(Math.min(y, maxDegree), -maxDegree);
    const rotY = Math.max(Math.min(x, maxDegree), -maxDegree);

    mainPhoto.style.transition = "transform 0.2s ease-out";
    mainPhoto.style.transform = `perspective(1000px) rotateY(${rotY}deg) rotateX(${-rotX}deg)`;
}

// Evento para Mouse (PC)
document.addEventListener("mousemove", (e) => {
    const x = (window.innerWidth / 2 - e.pageX) / 60;
    const y = (window.innerHeight / 2 - e.pageY) / 60;
    applyRotation(x, y);
});

// Evento para Giroscópio (Celular)
window.addEventListener("deviceorientation", (event) => {
    if (event.gamma !== null && event.beta !== null) {
        applyRotation(event.gamma / 4, (event.beta - 45) / 4);
    }
});

// 5. Organização das Fotos da Galeria em Círculo
const carouselImages = document.querySelectorAll(".carousel img");
const totalImages = carouselImages.length;

function positionCarousel() {
    const radius = window.innerWidth < 600 ? 220 : 400; 
    carouselImages.forEach((img, i) => {
        const angle = i * (360 / totalImages);
        img.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
    });
}
positionCarousel();
window.addEventListener("resize", positionCarousel);

// 6. Sistema de Animação (Estrelas e Corações)
const sCanvas = document.getElementById("stars");
const hCanvas = document.getElementById("hearts");
const sCtx = sCanvas.getContext("2d");
const hCtx = hCanvas.getContext("2d");

function resizeCanvases() {
    sCanvas.width = hCanvas.width = window.innerWidth;
    sCanvas.height = hCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvases);
resizeCanvases();

let stars = Array.from({ length: 150 }, () => ({
    x: Math.random() * sCanvas.width,
    y: Math.random() * sCanvas.height,
    size: Math.random() * 2
}));

let hearts = Array.from({ length: 30 }, () => ({
    x: Math.random() * hCanvas.width,
    y: Math.random() * hCanvas.height,
    size: Math.random() * 4 + 2,
    speed: Math.random() * 1 + 0.5
}));

function animate() {
    sCtx.clearRect(0, 0, sCanvas.width, sCanvas.height);
    sCtx.fillStyle = "white";
    stars.forEach(s => {
        sCtx.beginPath();
        sCtx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        sCtx.fill();
    });

    hCtx.clearRect(0, 0, hCanvas.width, hCanvas.height);
    hCtx.fillStyle = "#ff4da6";
    hearts.forEach(h => {
        hCtx.beginPath();
        hCtx.arc(h.x, h.y, h.size, 0, Math.PI * 2);
        hCtx.fill();
        h.y -= h.speed;
        if (h.y < 0) {
            h.y = hCanvas.height;
            h.x = Math.random() * hCanvas.width;
        }
    });
    requestAnimationFrame(animate);
}
animate();

// ==========================================
// CONTROLE DA CÁPSULA DO TEMPO / LIVRO DIGITAL
// ==========================================

const capsuleModal = document.getElementById("capsuleModal");
const openCapsuleBtn = document.getElementById("openCapsule");
const closeCapsuleBtn = document.getElementById("closeCapsule");
const pages = document.querySelectorAll(".book-page");
const pageIndicator = document.getElementById("pageIndicator");
const prevPageBtn = document.getElementById("prevPage");
const nextPageBtn = document.getElementById("nextPage");

let currentPage = 0;

function updatePageVisibility() {
    pages.forEach((p, idx) => {
        p.classList.toggle("active", idx === currentPage);
    });
    if (pageIndicator) {
        pageIndicator.innerText = currentPage === 0 ? "Capa" : `Página ${currentPage} de ${pages.length - 1}`;
    }
}

function goToPage(pageIndex) {
    if (pageIndex >= 0 && pageIndex < pages.length) {
        currentPage = pageIndex;
        updatePageVisibility();
    }
}

if (openCapsuleBtn) {
    openCapsuleBtn.onclick = () => {
        capsuleModal.style.display = "flex";
    };
}

if (closeCapsuleBtn) {
    closeCapsuleBtn.onclick = () => {
        capsuleModal.style.display = "none";
    };
}

if (prevPageBtn) {
    prevPageBtn.onclick = () => {
        if (currentPage > 0) goToPage(currentPage - 1);
    };
}

if (nextPageBtn) {
    nextPageBtn.onclick = () => {
        if (currentPage < pages.length - 1) goToPage(currentPage + 1);
    };
}

function toggleLetter(id) {
    const letter = document.getElementById(id);
    if (letter) {
        letter.style.display = letter.style.display === "block" ? "none" : "block";
    }
}

function saveCapsuleData() {
    const inputs = document.querySelectorAll("#capsuleModal input, #capsuleModal textarea");
    inputs.forEach((input, i) => {
        if (input.type === "checkbox") {
            localStorage.setItem(`capsule_check_${i}`, input.checked);
        } else {
            localStorage.setItem(`capsule_text_${i}`, input.value);
        }
    });
    alert("Dados preservados na Cápsula!");
}

function loadCapsuleData() {
    const inputs = document.querySelectorAll("#capsuleModal input, #capsuleModal textarea");
    inputs.forEach((input, i) => {
        if (input.type === "checkbox") {
            const saved = localStorage.getItem(`capsule_check_${i}`);
            if (saved !== null) input.checked = saved === "true";
        } else {
            const saved = localStorage.getItem(`capsule_text_${i}`);
            if (saved !== null) input.value = saved;
        }
    });
}

window.addEventListener("DOMContentLoaded", loadCapsuleData);

// ==========================================
// MINIJOGO: UMA JORNADA PELO NOSSO TEMPO
// ==========================================

const gameModal = document.getElementById("gameModal");
const openGameBtn = document.getElementById("openGame");
const closeGameBtn = document.getElementById("closeGame");
const startGameBtn = document.getElementById("startGame");
const resumeGameBtn = document.getElementById("resumeGame");
const pauseGameBtn = document.getElementById("pauseGame");
const restartGameBtn = document.getElementById("restartGame");
const exitGameBtn = document.getElementById("exitGame");
const toggleMotionBtn = document.getElementById("toggleMotion");
const toggleGameSoundBtn = document.getElementById("toggleGameSound");
const gameCanvas = document.getElementById("loveGame");
const gameStartScreen = document.getElementById("gameStartScreen");
const gamePauseScreen = document.getElementById("gamePauseScreen");
const gameEnding = document.getElementById("gameEnding");
const gameObjective = document.getElementById("gameObjective");
const gameTogetherTime = document.getElementById("gameTogetherTime");
const endingTogetherTime = document.getElementById("endingTogetherTime");
const gameLeftBtn = document.getElementById("gameLeft");
const gameRightBtn = document.getElementById("gameRight");
const gameShell = gameModal ? gameModal.querySelector(".game-shell") : null;
const bgMusic = document.getElementById("bgMusic");
const gameCtx = gameCanvas ? gameCanvas.getContext("2d") : null;

const gameMemories = [
    { x: 170, y: 328, title: "WhatsApp", text: "Nos conhecemos pela internet, em um grupo de jogos e conversas." },
    { x: 330, y: 328, title: "Um tempo sem falar", text: "Depois ficamos aproximadamente um ano sem conversar." },
    { x: 490, y: 328, title: "Espírito Santo \u2194 RS", text: "Começamos um namoro à distância entre os dois lugares." },
    { x: 650, y: 328, title: "A primeira viagem", text: "João viajou sozinho para conhecer Natália pessoalmente." },
    { x: 790, y: 328, title: "Duas semanas", text: "Passaram aproximadamente duas semanas juntos no primeiro encontro." }
];

let gameState = "intro";
let gameOpen = false;
let player = { x: 74, y: 382, width: 44, height: 58, direction: 1 };
let collectedMemories = [];
let keys = { left: false, right: false };
let touchMove = { left: false, right: false };
let lastFrame = 0;
let timeLabelUpdatedAt = 0;
let motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const gameStars = Array.from({ length: 48 }, (_, i) => ({
    x: (i * 97 + 31) % 960,
    y: (i * 53 + 19) % 250,
    size: i % 5 === 0 ? 2 : 1,
    phase: i * 0.37
}));

function updateGameTogetherTime(force = false) {
    const now = performance.now();
    if (!force && now - timeLabelUpdatedAt < 900) return;
    timeLabelUpdatedAt = now;
    if (gameTogetherTime) {
        gameTogetherTime.innerText = formatTogetherTime(getTogetherTime());
    }
    if (endingTogetherTime) {
        endingTogetherTime.innerText = `${formatTogetherTime(getTogetherTime())}`;
    }
}

function resetGame() {
    player.x = 74;
    player.direction = 1;
    collectedMemories = [];
    keys.left = keys.right = false;
    touchMove.left = touchMove.right = false;
    gameState = "intro";
    gameStartScreen.hidden = false;
    gamePauseScreen.hidden = true;
    gameEnding.hidden = true;
    pauseGameBtn.innerHTML = "Ⅱ Pausar";
    gameObjective.innerText = "Inicie a aventura e encontre nossas lembranças no caminho.";
    updateGameTogetherTime(true);
}

function openGame() {
    if (!gameModal) return;
    gameOpen = true;
    gameModal.classList.add("open");
    gameModal.setAttribute("aria-hidden", "false");
    resetGame();
    closeGameBtn.focus();
}

function closeGame() {
    if (!gameModal) return;
    gameOpen = false;
    gameModal.classList.remove("open");
    gameModal.setAttribute("aria-hidden", "true");
    gameState = "paused";
    keys.left = keys.right = false;
    touchMove.left = touchMove.right = false;
    if (openGameBtn) openGameBtn.focus();
}

function startGame() {
    gameState = "playing";
    gameStartScreen.hidden = true;
    gamePauseScreen.hidden = true;
    gameEnding.hidden = true;
    gameObjective.innerText = "Colete nossas lembranças para chegar ao encontro.";
    lastFrame = performance.now();
    gameCanvas.focus();
}

function pauseGame() {
    if (gameState !== "playing") return;
    gameState = "paused";
    gamePauseScreen.hidden = false;
    pauseGameBtn.innerHTML = "▶ Continuar";
    resumeGameBtn.focus();
}

function resumeGame() {
    if (gameState !== "paused") return;
    gameState = "playing";
    gamePauseScreen.hidden = true;
    pauseGameBtn.innerHTML = "Ⅱ Pausar";
    lastFrame = performance.now();
    gameCanvas.focus();
}

function finishGame() {
    if (gameState === "ended") return;
    gameState = "ended";
    gameEnding.hidden = false;
    gameObjective.innerText = "Chegamos até aqui, com mais história para viver.";
    updateGameTogetherTime(true);
    restartGameBtn.focus();
}

function collectNearbyMemory() {
    gameMemories.forEach((memory, index) => {
        if (collectedMemories.includes(index)) return;
        const dx = Math.abs((player.x + player.width / 2) - memory.x);
        if (dx < 58) {
            collectedMemories.push(index);
            gameObjective.innerHTML = `<strong>${memory.title}</strong> — ${memory.text}`;
        }
    });

    if (collectedMemories.length === gameMemories.length && player.x >= 858) {
        finishGame();
    }
}

function roundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
}

function drawHeart(ctx, x, y, size, color, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.32);
    ctx.bezierCurveTo(x - size * 0.52, y - size * 0.16, x - size * 0.36, y - size * 0.68, x, y - size * 0.44);
    ctx.bezierCurveTo(x + size * 0.36, y - size * 0.68, x + size * 0.52, y - size * 0.16, x, y + size * 0.32);
    ctx.fill();
    ctx.restore();
}

function drawGame(timestamp, deltaSeconds) {
    if (!gameCtx) return;

    const sky = gameCtx.createLinearGradient(0, 0, 0, 540);
    sky.addColorStop(0, "#17112f");
    sky.addColorStop(0.58, "#35224a");
    sky.addColorStop(1, "#7a3d62");
    gameCtx.fillStyle = sky;
    gameCtx.fillRect(0, 0, 960, 540);

    gameCtx.save();
    gameStars.forEach(star => {
        const twinkle = motionReduced ? 0.7 : 0.55 + Math.sin(timestamp * 0.002 + star.phase) * 0.28;
        gameCtx.globalAlpha = twinkle;
        gameCtx.fillStyle = "#fff7fb";
        gameCtx.beginPath();
        gameCtx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        gameCtx.fill();
    });
    gameCtx.restore();

    drawHeart(gameCtx, 875, 88, 18, "#ff82bd", 0.16);
    drawHeart(gameCtx, 92, 118, 12, "#ff82bd", 0.12);

    gameCtx.fillStyle = "#241a3a";
    gameCtx.beginPath();
    gameCtx.moveTo(0, 390);
    gameCtx.lineTo(120, 318);
    gameCtx.lineTo(230, 390);
    gameCtx.lineTo(360, 292);
    gameCtx.lineTo(520, 390);
    gameCtx.lineTo(700, 280);
    gameCtx.lineTo(860, 390);
    gameCtx.lineTo(960, 330);
    gameCtx.lineTo(960, 540);
    gameCtx.lineTo(0, 540);
    gameCtx.closePath();
    gameCtx.fill();

    gameCtx.fillStyle = "#171426";
    gameCtx.fillRect(0, 405, 960, 135);

    gameCtx.fillStyle = "#e9a9ca";
    gameCtx.fillRect(0, 402, 960, 5);

    gameCtx.setLineDash([22, 28]);
    gameCtx.strokeStyle = "rgba(255, 214, 232, 0.42)";
    gameCtx.lineWidth = 3;
    gameCtx.beginPath();
    gameCtx.moveTo(0, 473);
    gameCtx.lineTo(960, 473);
    gameCtx.stroke();
    gameCtx.setLineDash([]);

    gameCtx.textAlign = "center";
    gameCtx.fillStyle = "#fff";
    gameCtx.font = "700 17px Poppins, sans-serif";
    gameCtx.fillText("ESPÍRITO SANTO", 80, 390);
    gameCtx.fillText("RIO GRANDE DO SUL", 880, 390);

    gameMemories.forEach((memory, index) => {
        const collected = collectedMemories.includes(index);
        const floatY = motionReduced ? 0 : Math.sin(timestamp * 0.003 + index) * 4;
        const cardY = memory.y + floatY;

        if (!collected) {
            gameCtx.save();
            gameCtx.shadowColor = "rgba(255, 77, 166, 0.8)";
            gameCtx.shadowBlur = 18;
            gameCtx.fillStyle = "#ff79b7";
            roundedRect(gameCtx, memory.x - 22, cardY - 28, 44, 44, 12);
            gameCtx.fill();
            gameCtx.restore();

            gameCtx.fillStyle = "#fff";
            gameCtx.font = "700 24px Georgia, serif";
            gameCtx.textAlign = "center";
            gameCtx.fillText("♥", memory.x, cardY);
        } else {
            gameCtx.save();
            gameCtx.globalAlpha = 0.55;
            gameCtx.fillStyle = "#c9a2b7";
            gameCtx.beginPath();
            gameCtx.arc(memory.x, cardY - 2, 14, 0, Math.PI * 2);
            gameCtx.fill();
            gameCtx.restore();
        }
    });

    const gateGlow = collectedMemories.length === gameMemories.length;
    gameCtx.save();
    gameCtx.shadowColor = gateGlow ? "rgba(255, 77, 166, 0.9)" : "rgba(255, 255, 255, 0.15)";
    gameCtx.shadowBlur = gateGlow ? 26 : 8;
    gameCtx.fillStyle = gateGlow ? "#ff4da6" : "#6f4e66";
    roundedRect(gameCtx, 878, 330, 54, 72, 27);
    gameCtx.fill();
    gameCtx.restore();

    gameCtx.fillStyle = "#fff";
    gameCtx.font = "700 13px Poppins, sans-serif";
    gameCtx.textAlign = "center";
    gameCtx.fillText(gateGlow ? "Natália" : "Esperando", 905, 418);

    const playerBounce = motionReduced || gameState !== "playing" ? 0 : Math.abs(Math.sin(timestamp * 0.012)) * 2;
    const px = player.x;
    const py = player.y - playerBounce;

    gameCtx.save();
    gameCtx.shadowColor = "rgba(255, 77, 166, 0.75)";
    gameCtx.shadowBlur = 16;
    drawHeart(gameCtx, px + 22, py + 24, 24, "#ff79b7");
    gameCtx.restore();

    gameCtx.fillStyle = "#f4e8ee";
    gameCtx.fillRect(px + 13, py + 43, 18, 15);
    gameCtx.fillStyle = "#8f6a82";
    gameCtx.fillRect(px + 10, py + 56, 9, 5);
    gameCtx.fillRect(px + 26, py + 56, 9, 5);

    const progress = Math.max(0, Math.min(100, (collectedMemories.length / gameMemories.length) * 100));
    gameCtx.fillStyle = "rgba(255,255,255,0.12)";
    roundedRect(gameCtx, 315, 16, 330, 12, 6);
    gameCtx.fill();
    gameCtx.fillStyle = "#ff79b7";
    roundedRect(gameCtx, 315, 16, 330 * progress / 100, 12, 6);
    gameCtx.fill();
    gameCtx.fillStyle = "#fff";
    gameCtx.font = "700 12px Poppins, sans-serif";
    gameCtx.textAlign = "center";
    gameCtx.fillText(`${collectedMemories.length} de ${gameMemories.length} lembranças`, 480, 47);

    if (gameState === "playing") {
        const movingLeft = keys.left || touchMove.left;
        const movingRight = keys.right || touchMove.right;
        if (movingLeft) {
            player.x -= 180 * deltaSeconds;
            player.direction = -1;
        }
        if (movingRight) {
            player.x += 180 * deltaSeconds;
            player.direction = 1;
        }
        player.x = Math.max(24, Math.min(884, player.x));
        collectNearbyMemory();
    }
}

function gameLoop(timestamp) {
    if (gameOpen) {
        if (!lastFrame) lastFrame = timestamp;
        const deltaSeconds = Math.min((timestamp - lastFrame) / 1000, 0.032);
        lastFrame = timestamp;
        drawGame(timestamp, deltaSeconds);
        updateGameTogetherTime();
    }
    requestAnimationFrame(gameLoop);
}

function setTouchMove(direction, active, button) {
    touchMove[direction] = active;
    if (button) button.classList.toggle("pressed", active);
}

if (openGameBtn) openGameBtn.addEventListener("click", openGame);
if (closeGameBtn) closeGameBtn.addEventListener("click", closeGame);
if (exitGameBtn) exitGameBtn.addEventListener("click", closeGame);
if (startGameBtn) startGameBtn.addEventListener("click", startGame);
if (restartGameBtn) restartGameBtn.addEventListener("click", () => {
    resetGame();
    startGame();
});
if (resumeGameBtn) resumeGameBtn.addEventListener("click", resumeGame);
if (pauseGameBtn) pauseGameBtn.addEventListener("click", () => {
    if (gameState === "playing") pauseGame();
    else if (gameState === "paused") resumeGame();
});

if (toggleMotionBtn) {
    if (motionReduced) {
        toggleMotionBtn.setAttribute("aria-pressed", "true");
        toggleMotionBtn.innerText = "✦ Movimento reduzido";
    }
    toggleMotionBtn.addEventListener("click", () => {
        motionReduced = !motionReduced;
        gameModal.classList.toggle("game-reduced-motion", motionReduced);
        toggleMotionBtn.setAttribute("aria-pressed", String(motionReduced));
        toggleMotionBtn.innerText = motionReduced ? "✦ Movimento reduzido" : "✦ Reduzir movimento";
    });
}

if (toggleGameSoundBtn) {
    toggleGameSoundBtn.addEventListener("click", () => {
        if (!bgMusic) return;
        bgMusic.muted = !bgMusic.muted;
        toggleGameSoundBtn.setAttribute("aria-pressed", String(bgMusic.muted));
        toggleGameSoundBtn.innerText = bgMusic.muted ? "♪ Retomar música" : "♪ Silenciar música";
        if (!bgMusic.muted) {
            bgMusic.play().catch(() => {});
        }
    });
}

if (gameLeftBtn) {
    gameLeftBtn.addEventListener("pointerdown", event => {
        event.preventDefault();
        setTouchMove("left", true, gameLeftBtn);
    });
    gameLeftBtn.addEventListener("pointerup", () => setTouchMove("left", false, gameLeftBtn));
    gameLeftBtn.addEventListener("pointerleave", () => setTouchMove("left", false, gameLeftBtn));
    gameLeftBtn.addEventListener("pointercancel", () => setTouchMove("left", false, gameLeftBtn));
}

if (gameRightBtn) {
    gameRightBtn.addEventListener("pointerdown", event => {
        event.preventDefault();
        setTouchMove("right", true, gameRightBtn);
    });
    gameRightBtn.addEventListener("pointerup", () => setTouchMove("right", false, gameRightBtn));
    gameRightBtn.addEventListener("pointerleave", () => setTouchMove("right", false, gameRightBtn));
    gameRightBtn.addEventListener("pointercancel", () => setTouchMove("right", false, gameRightBtn));
}

document.addEventListener("keydown", event => {
    if (!gameOpen) return;
    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
        event.preventDefault();
        keys.left = true;
    }
    if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        event.preventDefault();
        keys.right = true;
    }
    if (event.key === "Escape") {
        event.preventDefault();
        if (gameState === "playing") pauseGame();
        else closeGame();
    }
});

document.addEventListener("keyup", event => {
    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") keys.left = false;
    if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") keys.right = false;
});

if (gameModal) {
    gameModal.addEventListener("click", event => {
        if (event.target === gameModal) closeGame();
    });
}

if (motionReduced && gameModal) {
    gameModal.classList.add("game-reduced-motion");
}

requestAnimationFrame(gameLoop);
      
