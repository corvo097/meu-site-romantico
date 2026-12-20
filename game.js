// Uma aventura de plataforma original, desenhada em canvas.
const gameModal = document.getElementById("gameModal");
const openGameButton = document.getElementById("openGame");
const closeGameButton = document.getElementById("closeGame");
const startGameButton = document.getElementById("startGame");
const continueChapterButton = document.getElementById("continueChapter");
const resumeGameButton = document.getElementById("resumeGame");
const pauseGameButton = document.getElementById("pauseGame");
const restartGameButton = document.getElementById("restartGame");
const exitGameButton = document.getElementById("exitGame");
const reduceMotionButton = document.getElementById("toggleMotion");
const toggleMusicButton = document.getElementById("toggleGameSound");
const canvas = document.getElementById("loveGame");
const context = canvas ? canvas.getContext("2d") : null;
const startScreen = document.getElementById("gameStartScreen");
const chapterScreen = document.getElementById("gameChapterScreen");
const pauseScreen = document.getElementById("gamePauseScreen");
const endingScreen = document.getElementById("gameEnding");
const objective = document.getElementById("gameObjective");
const togetherTime = document.getElementById("gameTogetherTime");
const endingTime = document.getElementById("endingTogetherTime");
const music = document.getElementById("bgMusic");

const WORLD_WIDTH = 4600;
const GROUND_Y = 432;
const WALK_SPEED = 260;
const JUMP_SPEED = -610;
const GRAVITY = 1550;
const END_GATE_X = 4300;

const chapters = [
    {
        start: 0,
        title: "Onde tudo começou",
        text: "João e Natália se conheceram pela internet, em um grupo de jogos e conversas no WhatsApp. No começo, viviam se provocando."
    },
    {
        start: 850,
        title: "Um tempo em silêncio",
        text: "Depois das conversas e provocações, vocês passaram aproximadamente um ano sem conversar."
    },
    {
        start: 1600,
        title: "O reencontro",
        text: "Mais tarde, Natália encontrou João pelas redes sociais. Vocês voltaram a conversar."
    },
    {
        start: 2450,
        title: "Entre dois estados",
        text: "A conversa virou um namoro à distância entre Espírito Santo e Rio Grande do Sul. Depois surgiu a promessa de um encontro presencial."
    },
    {
        start: 3300,
        title: "A viagem até você",
        text: "João viajou sozinho para conhecer Natália pessoalmente. Foram aproximadamente duas semanas juntos."
    }
];

const memories = [
    { x: 260, title: "WhatsApp", text: "Vocês se conheceram em um grupo de jogos e conversas." },
    { x: 520, title: "As provocações", text: "No começo, viviam se provocando." },
    { x: 1050, title: "Um ano", text: "Vocês ficaram aproximadamente um ano sem conversar." },
    { x: 1810, title: "Redes sociais", text: "Natália encontrou João pelas redes sociais, e vocês voltaram a conversar." },
    { x: 2530, title: "Espírito Santo ↔ Rio Grande do Sul", text: "O namoro começou à distância entre os dois estados." },
    { x: 2820, title: "Sou capixaba", text: "Uma lembrança registrada no capítulo da primeira viagem." },
    { x: 3070, title: "Cacetinho", text: "Uma palavra que virou piada interna depois da ida à padaria." },
    { x: 3410, title: "A primeira viagem", text: "João viajou sozinho para conhecer Natália." },
    { x: 3720, title: "O homem da garrafa", text: "Uma lembrança engraçada registrada sobre a primeira viagem." },
    { x: 4050, title: "Duas semanas", text: "O primeiro encontro durou aproximadamente duas semanas." }
];

const gaps = [630, 1390, 2200, 3060, 3800];
const platforms = [];
let floorStart = 0;
gaps.forEach(gapStart => {
    platforms.push({ x: floorStart, y: GROUND_Y, width: gapStart - floorStart, height: 108, kind: "ground" });
    floorStart = gapStart + 72;
});
platforms.push({ x: floorStart, y: GROUND_Y, width: WORLD_WIDTH - floorStart, height: 108, kind: "ground" });

const scenePalettes = [
    ["#16132e", "#55365c", "#e79ac1"],
    ["#17182f", "#34304a", "#b8a6bb"],
    ["#211a43", "#60436c", "#f0a8cf"],
    ["#102b42", "#4b4669", "#f2a0c6"],
    ["#381c43", "#9d4e78", "#ffd0de"]
];

let state = "intro";
let gameIsOpen = false;
let player = { x: 45, y: GROUND_Y - 84, width: 48, height: 84, velocityY: 0, grounded: false, facing: 1 };
let cameraX = 0;
let chapterIndex = -1;
let checkpointX = 45;
let collected = new Set();
let inputs = { left: false, right: false, jump: false };
let jumpRequested = false;
let lastFrameTime = 0;
let lastTimeUpdate = 0;
let statusTimer = 0;
let motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateTogetherLabels(force = false) {
    const now = performance.now();
    if (!force && now - lastTimeUpdate < 900) return;
    lastTimeUpdate = now;
    const time = window.getTogetherTime();
    const text = window.formatTogetherTime(time);
    if (togetherTime) togetherTime.innerText = text;
    if (endingTime) endingTime.innerText = text;
}

function setObjective(message, duration = 0) {
    if (objective) objective.innerText = message;
    statusTimer = duration;
}

function clearInputs() {
    inputs.left = false;
    inputs.right = false;
    inputs.jump = false;
    jumpRequested = false;
    document.querySelectorAll(".game-touch-button").forEach(button => button.classList.remove("pressed"));
}

function resetPlatformer() {
    player = { x: 45, y: GROUND_Y - 84, width: 48, height: 84, velocityY: 0, grounded: true, facing: 1 };
    cameraX = 0;
    chapterIndex = -1;
    checkpointX = 45;
    collected = new Set();
    gameModal.classList.remove("game-is-ended");
    clearInputs();
    state = "intro";
    startScreen.hidden = false;
    chapterScreen.hidden = true;
    pauseScreen.hidden = true;
    endingScreen.hidden = true;
    pauseGameButton.innerText = "Ⅱ Pausar";
    setObjective("Atravesse as fases, salte os intervalos e encontre as lembranças.");
    updateTogetherLabels(true);
}

function openGame() {
    gameIsOpen = true;
    gameModal.classList.add("open");
    gameModal.setAttribute("aria-hidden", "false");
    resetPlatformer();
    closeGameButton.focus();
}

function closeGame() {
    gameIsOpen = false;
    gameModal.classList.remove("open");
    gameModal.setAttribute("aria-hidden", "true");
    state = "paused";
    clearInputs();
    openGameButton.focus();
}

function showChapter(index) {
    chapterIndex = index;
    checkpointX = chapters[index].start + 18;
    state = "chapter";
    clearInputs();
    document.getElementById("chapterNumber").innerText = `CAPÍTULO ${index + 1} DE ${chapters.length}`;
    document.getElementById("chapterTitle").innerText = chapters[index].title;
    document.getElementById("chapterText").innerText = chapters[index].text;
    continueChapterButton.innerText = index === 0 ? "Começar a aventura" : "Seguir caminho";
    chapterScreen.hidden = false;
    continueChapterButton.focus();
}

function continueChapter() {
    if (state !== "chapter") return;
    chapterScreen.hidden = true;
    state = "playing";
    setObjective("Use ← → ou A/D para andar; salte com Espaço, ↑ ou W.");
    lastFrameTime = performance.now();
    canvas.focus();
}

function startPlatformer() {
    startScreen.hidden = true;
    showChapter(0);
}

function pausePlatformer() {
    if (state !== "playing") return;
    state = "paused";
    clearInputs();
    pauseScreen.hidden = false;
    pauseGameButton.innerText = "▶ Continuar";
    resumeGameButton.focus();
}

function resumePlatformer() {
    if (state !== "paused") return;
    pauseScreen.hidden = true;
    state = "playing";
    pauseGameButton.innerText = "Ⅱ Pausar";
    lastFrameTime = performance.now();
    canvas.focus();
}

function finishPlatformer() {
    state = "ended";
    gameModal.classList.add("game-is-ended");
    endingScreen.hidden = false;
    setObjective("A distância ficou para trás. O tempo de vocês continua contando.");
    updateTogetherLabels(true);
    restartGameButton.focus({ preventScroll: true });
}

function respawnAtCheckpoint() {
    player.x = checkpointX;
    player.y = GROUND_Y - player.height;
    player.velocityY = 0;
    player.grounded = false;
    setObjective("A estrada continua. Tente mais uma vez.", 2.6);
}

function collectMemories() {
    memories.forEach((memory, index) => {
        if (collected.has(index)) return;
        const playerCenterX = player.x + player.width / 2;
        const playerCenterY = player.y + player.height / 2;
        if (Math.abs(playerCenterX - memory.x) < 48 && Math.abs(playerCenterY - 365) < 90) {
            collected.add(index);
            setObjective(`${memory.title} — ${memory.text}`, 4.5);
        }
    });
}

function collidesVertically(a, b) {
    return a.y < b.y + b.height && a.y + a.height > b.y;
}

function updatePlayer(deltaSeconds) {
    const previousX = player.x;
    const previousBottom = player.y + player.height;
    const direction = Number(inputs.right) - Number(inputs.left);
    player.x = Math.max(0, Math.min(WORLD_WIDTH - player.width, player.x + direction * WALK_SPEED * deltaSeconds));
    if (direction) player.facing = direction;

    platforms.forEach(platform => {
        if (!collidesVertically(player, platform)) return;
        const crossedRight = previousX + player.width <= platform.x && player.x + player.width > platform.x;
        const crossedLeft = previousX >= platform.x + platform.width && player.x < platform.x + platform.width;
        if (direction > 0 && crossedRight) player.x = platform.x - player.width;
        if (direction < 0 && crossedLeft) player.x = platform.x + platform.width;
    });

    if (jumpRequested && player.grounded) {
        player.velocityY = JUMP_SPEED;
        player.grounded = false;
    }
    jumpRequested = false;
    player.velocityY = Math.min(player.velocityY + GRAVITY * deltaSeconds, 900);
    player.y += player.velocityY * deltaSeconds;
    player.grounded = false;

    if (player.velocityY >= 0) {
        platforms.forEach(platform => {
            const overlapsHorizontally = player.x + player.width > platform.x && player.x < platform.x + platform.width;
            const currentBottom = player.y + player.height;
            if (overlapsHorizontally && previousBottom <= platform.y + 2 && currentBottom >= platform.y) {
                player.y = platform.y - player.height;
                player.velocityY = 0;
                player.grounded = true;
            }
        });
    }

    if (player.y > 580) respawnAtCheckpoint();
    cameraX = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, player.x - 330));

    const nextChapter = chapterIndex + 1;
    if (nextChapter < chapters.length && player.x >= chapters[nextChapter].start) {
        showChapter(nextChapter);
        return;
    }

    if (player.x >= END_GATE_X) {
        if (collected.size === memories.length) {
            finishPlatformer();
        } else {
            player.x = END_GATE_X - 16;
            const remaining = memories.length - collected.size;
            setObjective(`O reencontro espera pelas ${remaining} lembrança${remaining === 1 ? "" : "s"} que faltam.`);
        }
    }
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

function drawAvatar(ctx, centerX, y, facing, isNat = false, bounce = 0) {
    const skin = isNat ? "#f4c9bd" : "#e4b7a5";
    const hair = isNat ? "#3d2637" : "#30283b";
    const shirt = isNat ? "#ff8fc2" : "#ead9f2";
    const legOffset = bounce ? Math.sin(bounce) * 3 : 0;
    ctx.save();
    ctx.translate(centerX, y);
    ctx.scale(facing * 1.6, 1.6);
    ctx.fillStyle = hair;
    ctx.fillRect(-10, 4, 20, 9);
    ctx.fillRect(-9, 8, 4, 11);
    ctx.fillStyle = skin;
    ctx.fillRect(-8, 10, 16, 16);
    ctx.fillStyle = "#342438";
    ctx.fillRect(2, 16, 2, 2);
    ctx.fillStyle = shirt;
    ctx.fillRect(-12, 27, 24, 16);
    ctx.fillStyle = "#ffb5d3";
    ctx.fillRect(-12, 27, 4, 15);
    ctx.fillStyle = "#40324a";
    ctx.fillRect(-9, 43, 7, 7 + legOffset);
    ctx.fillRect(2, 43, 7, 7 - legOffset);
    ctx.fillStyle = "#f4e8ee";
    ctx.fillRect(-10, 49 + legOffset, 9, 4);
    ctx.fillRect(2, 49 - legOffset, 9, 4);
    if (!isNat) {
        ctx.fillStyle = "#8b6045";
        ctx.fillRect(-14, 29, 4, 17);
    }
    ctx.restore();
}

function drawBackground(timestamp, currentChapter) {
    const palette = scenePalettes[Math.max(0, currentChapter)];
    const sky = context.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, palette[0]);
    sky.addColorStop(0.7, palette[1]);
    sky.addColorStop(1, palette[2]);
    context.fillStyle = sky;
    context.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 70; i++) {
        const starX = ((i * 137 + 23 - cameraX * 0.12) % canvas.width + canvas.width) % canvas.width;
        const starY = (i * 61 + 17) % 245;
        const alpha = motionReduced ? 0.65 : 0.45 + Math.sin(timestamp * 0.0015 + i) * 0.25;
        context.globalAlpha = alpha;
        context.fillStyle = "#fff8fd";
        context.fillRect(starX, starY, i % 8 === 0 ? 3 : 2, i % 8 === 0 ? 3 : 2);
    }
    context.globalAlpha = 1;

    const hillOffset = (cameraX * 0.24) % 360;
    context.fillStyle = "rgba(25, 20, 48, 0.58)";
    context.beginPath();
    context.moveTo(0, 385);
    for (let x = -400 - hillOffset; x < canvas.width + 400; x += 360) {
        context.lineTo(x + 180, 285 + ((x / 360) % 2) * 28);
        context.lineTo(x + 360, 385);
    }
    context.lineTo(canvas.width, 440);
    context.lineTo(0, 440);
    context.closePath();
    context.fill();

    if (currentChapter === 1) {
        context.fillStyle = "rgba(227, 216, 235, 0.38)";
        context.font = "italic 20px Georgia, serif";
        context.textAlign = "center";
        context.fillText("um tempo sem conversar", canvas.width / 2, 112);
    } else if (currentChapter === 3) {
        context.fillStyle = "rgba(255,255,255,0.68)";
        context.font = "700 14px sans-serif";
        context.textAlign = "center";
        context.fillText("ESPÍRITO SANTO", 104, 286);
        context.fillText("RIO GRANDE DO SUL", canvas.width - 112, 286);
        context.strokeStyle = "rgba(255, 215, 235, 0.55)";
        context.setLineDash([6, 8]);
        context.beginPath();
        context.moveTo(210, 282);
        context.quadraticCurveTo(canvas.width / 2, 218, canvas.width - 218, 282);
        context.stroke();
        context.setLineDash([]);
    }
}

function drawPlatforms() {
    platforms.forEach(platform => {
        const screenX = platform.x - cameraX;
        if (screenX > canvas.width || screenX + platform.width < 0) return;
        context.fillStyle = platform.kind === "float" ? "#8f607e" : "#29223d";
        context.fillRect(screenX, platform.y, platform.width, platform.height);
        context.fillStyle = platform.kind === "float" ? "#ffc0dc" : "#f0a3ca";
        context.fillRect(screenX, platform.y, platform.width, 5);
        context.fillStyle = "rgba(255, 234, 245, 0.16)";
        for (let tile = 14; tile < platform.width; tile += 36) {
            context.fillRect(screenX + tile, platform.y + 13, 2, platform.height - 16);
        }
    });

    context.fillStyle = "rgba(255, 237, 247, 0.45)";
    context.setLineDash([18, 22]);
    context.beginPath();
    context.moveTo(0, 495);
    context.lineTo(canvas.width, 495);
    context.strokeStyle = "rgba(255, 237, 247, 0.45)";
    context.lineWidth = 2;
    context.stroke();
    context.setLineDash([]);
}

function drawMemories(timestamp) {
    memories.forEach((memory, index) => {
        if (collected.has(index)) return;
        const x = memory.x - cameraX;
        if (x < -40 || x > canvas.width + 40) return;
        const bob = motionReduced ? 0 : Math.sin(timestamp * 0.003 + index * 0.8) * 6;
        const y = 365 + bob;
        context.save();
        context.shadowColor = "#ff75b5";
        context.shadowBlur = 17;
        drawHeart(context, x, y, 23, index % 3 === 0 ? "#ffe0ed" : "#ff82bc");
        context.restore();
        context.fillStyle = "#fff";
        context.font = "700 11px sans-serif";
        context.textAlign = "center";
        context.fillText(memory.title, x, y + 22);
    });
}

function drawGoal() {
    const x = END_GATE_X - cameraX;
    context.fillStyle = collected.size === memories.length ? "#ff8bc0" : "#745c76";
    context.fillRect(x, 336, 22, 96);
    context.fillRect(x + 22, 346, 28, 12);
    drawHeart(context, x + 24, 321, 27, "#fff0f8");
    context.fillStyle = "#fff";
    context.font = "700 13px sans-serif";
    context.textAlign = "center";
    context.fillText("Natália", x + 18, 453);
}

function drawProgress() {
    const barX = canvas.width / 2 - 160;
    const progress = collected.size / memories.length;
    context.fillStyle = "rgba(20, 14, 34, 0.75)";
    context.beginPath();
    context.roundRect(barX - 10, 16, 340, 36, 12);
    context.fill();
    context.fillStyle = "rgba(255,255,255,0.2)";
    context.fillRect(barX, 29, 320, 8);
    context.fillStyle = "#ff8bc0";
    context.fillRect(barX, 29, 320 * progress, 8);
    context.fillStyle = "#fff";
    context.font = "700 11px sans-serif";
    context.textAlign = "center";
    context.fillText(`${collected.size} de ${memories.length} lembranças`, canvas.width / 2, 23);
}

function drawPlatformer(timestamp) {
    if (!context) return;
    const safeChapterIndex = Math.max(0, chapterIndex);
    drawBackground(timestamp, safeChapterIndex);
    drawPlatforms();
    drawMemories(timestamp);
    drawGoal();

    if (!motionReduced && state === "playing" && (inputs.left || inputs.right)) {
        const bounce = timestamp * 0.018;
        drawAvatar(context, player.x - cameraX + player.width / 2, player.y, player.facing, false, bounce);
    } else {
        drawAvatar(context, player.x - cameraX + player.width / 2, player.y, player.facing, false);
    }
    if (player.x > END_GATE_X - 240) {
        drawAvatar(context, END_GATE_X + 122 - cameraX, GROUND_Y - 84, -1, true);
    }
    drawProgress();

}

function gameFrame(timestamp) {
    if (gameIsOpen) {
        const deltaSeconds = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 1000, 0.032) : 0;
        lastFrameTime = timestamp;
        if (state === "playing") {
            updatePlayer(deltaSeconds);
            collectMemories();
            if (statusTimer > 0) {
                statusTimer -= deltaSeconds;
                if (statusTimer <= 0) {
                    setObjective(`Fase ${chapterIndex + 1} de ${chapters.length} — ${chapters[chapterIndex].title}`);
                }
            }
        }
        drawPlatformer(timestamp);
        updateTogetherLabels();
    }
    requestAnimationFrame(gameFrame);
}

function setDirection(direction, pressed, button) {
    inputs[direction] = pressed;
    if (button) button.classList.toggle("pressed", pressed);
}

function bindTouchButton(buttonId, direction) {
    const button = document.getElementById(buttonId);
    if (!button) return;
    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        if (direction === "jump") {
            jumpRequested = true;
            button.classList.add("pressed");
        } else {
            setDirection(direction, true, button);
        }
        if (button.setPointerCapture && event.isTrusted) button.setPointerCapture(event.pointerId);
    });
    const release = () => {
        if (direction === "jump") button.classList.remove("pressed");
        else setDirection(direction, false, button);
    };
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
}

openGameButton.addEventListener("click", openGame);
closeGameButton.addEventListener("click", closeGame);
exitGameButton.addEventListener("click", closeGame);
startGameButton.addEventListener("click", startPlatformer);
continueChapterButton.addEventListener("click", continueChapter);
resumeGameButton.addEventListener("click", resumePlatformer);
restartGameButton.addEventListener("click", () => {
    resetPlatformer();
    startPlatformer();
});
pauseGameButton.addEventListener("click", () => {
    if (state === "playing") pausePlatformer();
    else if (state === "paused") resumePlatformer();
});

bindTouchButton("gameLeft", "left");
bindTouchButton("gameRight", "right");
bindTouchButton("gameJump", "jump");

document.addEventListener("keydown", event => {
    if (!gameIsOpen) return;
    const key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", " ", "a", "d", "w"].includes(key)) {
        event.preventDefault();
    }
    if (key === "arrowleft" || key === "a") inputs.left = true;
    if (key === "arrowright" || key === "d") inputs.right = true;
    if ((key === "arrowup" || key === " " || key === "w") && !event.repeat) jumpRequested = true;
    if (key === "escape") {
        if (state === "playing") pausePlatformer();
        else closeGame();
    }
});

document.addEventListener("keyup", event => {
    const key = event.key.toLowerCase();
    if (key === "arrowleft" || key === "a") inputs.left = false;
    if (key === "arrowright" || key === "d") inputs.right = false;
});

gameModal.addEventListener("click", event => {
    if (event.target === gameModal) closeGame();
});

reduceMotionButton.addEventListener("click", () => {
    motionReduced = !motionReduced;
    gameModal.classList.toggle("game-reduced-motion", motionReduced);
    reduceMotionButton.setAttribute("aria-pressed", String(motionReduced));
    reduceMotionButton.innerText = motionReduced ? "✦ Movimento reduzido" : "✦ Reduzir movimento";
});

if (motionReduced) {
    gameModal.classList.add("game-reduced-motion");
    reduceMotionButton.setAttribute("aria-pressed", "true");
    reduceMotionButton.innerText = "✦ Movimento reduzido";
}

toggleMusicButton.addEventListener("click", () => {
    music.muted = !music.muted;
    toggleMusicButton.setAttribute("aria-pressed", String(music.muted));
    toggleMusicButton.innerText = music.muted ? "♪ Retomar música" : "♪ Silenciar música";
    if (!music.muted) music.play().catch(() => {});
});

requestAnimationFrame(gameFrame);
