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

