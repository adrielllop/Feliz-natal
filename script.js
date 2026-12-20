const loader=document.getElementById("loader");
const site=document.getElementById("site");
const passwordGate=document.getElementById("passwordGate");
let authorized=!passwordGate;
if(passwordGate){
  if(loader){loader.inert=true;loader.setAttribute("aria-hidden","true");}
  if(site){site.inert=true;site.setAttribute("aria-hidden","true");}
}
const progress=document.getElementById("progress");
const percent=document.getElementById("percent");
const santa=document.getElementById("santaRunner");
const santaFrame = document.getElementById("santaFrame");
const runningFrames = [
  "papai-noel-01.webp",
  "papai-noel-02.webp",
  "papai-noel-03.webp",
  "papai-noel-04.webp"
];
let runningFrameIndex = 0;
// Pré-carrega os quatro desenhos para a corrida ficar contínua, sem quadros brancos.
runningFrames.forEach((src) => { const frameImage = new Image(); frameImage.src = src; });
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  window.setInterval(() => {
    if (loader.classList.contains("done")) return;
    runningFrameIndex = (runningFrameIndex + 1) % runningFrames.length;
    santaFrame.src = runningFrames[runningFrameIndex];
  }, 120);
}
let value=0;
let loadingStarted=false;
function startLoading(){
  if(loadingStarted)return;
  loadingStarted=true;
  const timer=window.setInterval(()=>{
    value=Math.min(100,value+1);
    progress.style.width=value+"%";
    percent.textContent=value+"%";
    santa.style.left=value+"%";
    if(value>=100){
      window.clearInterval(timer);
      window.setTimeout(()=>{loader.classList.add("done");site.classList.add("visible");},500);
    }
  },38);
}
if(!passwordGate)startLoading();
const modal=document.getElementById("modal");
const open=()=>{modal.classList.add("open");modal.setAttribute("aria-hidden","false");};
const close=()=>{modal.classList.remove("open");modal.setAttribute("aria-hidden","true");};
document.getElementById("surpriseBtn").addEventListener("click",open);
document.getElementById("modalX").addEventListener("click",close);
document.getElementById("modalClose").addEventListener("click",close);
modal.addEventListener("click",e=>{if(e.target===modal)close();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});

const giftMessageText = document.getElementById("giftMessageText");
document.querySelectorAll(".gift-box").forEach((gift) => {
  gift.addEventListener("click", () => {
    gift.classList.remove("opened");
    void gift.offsetWidth;
    gift.classList.add("opened");
    giftMessageText.textContent = gift.dataset.message;
    document.getElementById("giftMessage").classList.add("revealed");
  });
});

// A música só pode iniciar depois que a senha correta liberar a tela.
// O botão alterna entre “Tocar música” e “Pausar música” conforme o estado do áudio.
const music = document.getElementById("musicaNatal");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = musicToggle.querySelector(".music-label");
if(passwordGate) musicToggle.inert=true;
function showMusicState(isPlaying) {
  musicToggle.classList.toggle("is-playing", isPlaying);
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  const label = isPlaying ? "Pausar música" : "Tocar música";
  musicToggle.setAttribute("aria-label", label);
  musicLabel.textContent = label;
}
music.volume = 0.48;
musicToggle.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      showMusicState(true);
    } catch (error) {
      showMusicState(false);
      musicLabel.textContent = "Tocar música";
    }
  } else {
    music.pause();
  }
});
music.addEventListener("play", () => showMusicState(true));
music.addEventListener("pause", () => showMusicState(false));
music.addEventListener("error", () => {
  musicToggle.disabled = true;
  musicToggle.setAttribute("aria-label", "Não foi possível carregar a música");
  musicLabel.textContent = "Erro ao carregar música";
});
// A tela inicial aceita apenas o código definido; a página e o áudio ficam atrás dela.
const passwordForm = document.getElementById("passwordForm");
const passwordInput = document.getElementById("passwordInput");
const passwordSubmit = document.getElementById("passwordSubmit");
const passwordError = document.getElementById("passwordError");

function positionPasswordControls() {
  if (!passwordGate) return;
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const imageWidth = 941;
  const imageHeight = 1672;
  const imageRatio = imageWidth / imageHeight;
  const viewportRatio = viewportWidth / viewportHeight;
  let scale;
  let offsetX;
  let offsetY;

  if (viewportRatio >= imageRatio) {
    // Em telas largas, exibe a arte inteira ao centro, sem cortar o campo nem o botão.
    scale = Math.min(viewportWidth / imageWidth, viewportHeight / imageHeight);
    offsetX = (viewportWidth - imageWidth * scale) / 2;
    offsetY = (viewportHeight - imageHeight * scale) / 2;
    document.getElementById("passwordArt").style.objectFit = "contain";
    document.getElementById("passwordArt").style.objectPosition = "center center";
  } else {
    // Em celulares altos, preenche a tela e mantém visível o campo e o botão da arte.
    scale = Math.max(viewportWidth / imageWidth, viewportHeight / imageHeight);
    offsetX = (viewportWidth - imageWidth * scale) * 0.30;
    offsetY = (viewportHeight - imageHeight * scale) / 2;
    document.getElementById("passwordArt").style.objectFit = "cover";
    document.getElementById("passwordArt").style.objectPosition = "30% 50%";
  }

  function place(element, x, y, w, h) {
    element.style.left = `${offsetX + x * scale}px`;
    element.style.top = `${offsetY + y * scale}px`;
    element.style.width = `${w * scale}px`;
    element.style.height = `${h * scale}px`;
  }

  place(passwordInput, 211, 986, 600, 110);
  passwordInput.style.fontSize = `${Math.max(16, 42 * scale)}px`;
  passwordInput.style.paddingLeft = `${26 * scale}px`;
  passwordInput.style.paddingRight = `${18 * scale}px`;
  place(passwordSubmit, 139, 1182, 604, 158);
  place(passwordError, 204, 1119, 555, 51);
  passwordError.style.fontSize = `${Math.max(12, 31 * scale)}px`;
}

if (passwordForm && passwordInput && passwordError && passwordSubmit) {
  positionPasswordControls();
  window.addEventListener("resize", positionPasswordControls, { passive: true });
  passwordInput.addEventListener("input", () => {
    passwordError.hidden = true;
    passwordInput.removeAttribute("aria-invalid");
  });
  passwordForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (passwordInput.value.trim() !== "1983") {
      passwordError.hidden = false;
      passwordInput.value = "";
      passwordInput.setAttribute("aria-invalid", "true");
      passwordInput.focus();
      return;
    }

    authorized = true;
    loader.inert=false;
    loader.removeAttribute("aria-hidden");
    site.inert=false;
    site.removeAttribute("aria-hidden");
    musicToggle.inert=false;
    passwordError.hidden = true;
    passwordInput.removeAttribute("aria-invalid");
    passwordSubmit.disabled = true;
    startLoading();
    passwordGate.setAttribute("aria-hidden", "true");
    passwordGate.classList.add("is-unlocking");
    // O submit é um gesto do usuário, permitindo iniciar a música em navegadores móveis.
    music.play().catch(() => showMusicState(false));
    window.setTimeout(() => passwordGate.remove(), 380);
  });
}

if (!passwordGate) {
  // Mantém a abertura original caso a tela de senha seja retirada no futuro.
  music.play().catch(() => showMusicState(false));
}

// Fogos tradicionais em vários formatos: foguetes sobem e explodem repetidamente no céu.
(() => {
  const canvas = document.getElementById("fireworksCanvas");
  const site = document.getElementById("site");
  if (!canvas || !site) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!ctx || reduceMotion.matches) return;

  const colors = ["#ff3e2f", "#e52222", "#ff6a1f", "#ff8b24", "#ffb332", "#ffd36b", "#fff1cf"];
  const styles = ["peony", "ring", "willow", "chrysanthemum", "star"];
  const rockets = [];
  const sparks = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let lastFrame = 0;
  let nextLaunch = 0;

  function resizeCanvas() {
    pixelRatio = 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function launchFirework() {
    const x = width * (0.12 + Math.random() * 0.76);
    rockets.push({
      x, y: height + 12,
      vx: (Math.random() - 0.5) * 1.25,
      vy: -(7.3 + Math.random() * 1.8),
      targetY: height * (0.15 + Math.random() * 0.38),
      color: colors[Math.floor(Math.random() * 5)],
      style: styles[Math.floor(Math.random() * styles.length)],
      trail: [],
    });
  }

  function burst(rocket) {
    const count = rocket.style === "chrysanthemum" ? 60 : rocket.style === "star" ? 52 : 42;
    const offset = Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const angle = offset + i / count * Math.PI * 2;
      let speed;
      if (rocket.style === "ring") speed = 3.5 + Math.random() * 0.55;
      else if (rocket.style === "willow") speed = 1.0 + Math.random() * 4.0;
      else if (rocket.style === "chrysanthemum") speed = (i % 2 ? 2.8 : 4.8) + Math.random() * 0.75;
      else if (rocket.style === "star") speed = 3.7 + Math.cos(angle * 5) * 1.35 + Math.random() * 0.35;
      else speed = 1.25 + Math.pow(Math.random(), 0.55) * 4.9;
      const color = Math.random() < 0.32 ? colors[Math.floor(Math.random() * colors.length)] : rocket.color;
      sparks.push({
        x: rocket.x, y: rocket.y, previousX: rocket.x, previousY: rocket.y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        color, alpha: 0.98,
        decay: rocket.style === "willow" ? 0.0045 + Math.random() * 0.0045 : 0.007 + Math.random() * 0.008,
        size: 0.85 + Math.random() * 1.8,
        gravity: rocket.style === "willow" ? 0.055 : 0.032 + Math.random() * 0.02,
        twinkle: Math.random() < 0.3,
      });
    }
    sparks.push({
      x: rocket.x, y: rocket.y, previousX: rocket.x, previousY: rocket.y,
      vx: 0, vy: 0, color: "#fff7e6", alpha: 1, decay: 0.11,
      size: 9, gravity: 0, twinkle: false,
    });
    if (sparks.length > 300) sparks.splice(0, sparks.length - 300);
  }

  function drawRocket(rocket) {
    rocket.trail.push({ x: rocket.x, y: rocket.y });
    if (rocket.trail.length > 13) rocket.trail.shift();
    if (rocket.trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(rocket.trail[0].x, rocket.trail[0].y);
      for (let i = 1; i < rocket.trail.length; i++) ctx.lineTo(rocket.trail[i].x, rocket.trail[i].y);
      ctx.strokeStyle = rocket.color;
      ctx.lineWidth = 2;
      ctx.shadowColor = rocket.color;
      ctx.shadowBlur = 6;
      ctx.globalAlpha = 0.88;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }
    ctx.beginPath();
    ctx.arc(rocket.x, rocket.y, 2.1, 0, Math.PI * 2);
    ctx.fillStyle = "#fff8e8";
    ctx.shadowColor = rocket.color;
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function animate(now) {
    if (reduceMotion.matches) return;
    if (document.hidden || (lastFrame && now - lastFrame < 24)) { window.requestAnimationFrame(animate); return; }
    const step = Math.min((now - (lastFrame || now)) / 16.67, 2.2);
    lastFrame = now;
    ctx.clearRect(0, 0, width, height);

    if (authorized && site.classList.contains("visible") && now >= nextLaunch) {
      launchFirework();
      if (Math.random() < 0.12) window.setTimeout(launchFirework, 220 + Math.random() * 360);
      nextLaunch = now + 1300 + Math.random() * 1200;
    }

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rocket = rockets[i];
      rocket.x += rocket.vx * step;
      rocket.y += rocket.vy * step;
      rocket.vy += 0.043 * step;
      drawRocket(rocket);
      if (rocket.y <= rocket.targetY || rocket.vy >= -0.12) {
        burst(rocket);
        rockets.splice(i, 1);
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i];
      spark.previousX = spark.x;
      spark.previousY = spark.y;
      spark.x += spark.vx * step;
      spark.y += spark.vy * step;
      spark.vx *= Math.pow(0.986, step);
      spark.vy = spark.vy * Math.pow(0.986, step) + spark.gravity * step;
      spark.alpha -= spark.decay * step;
      if (spark.alpha <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      const twinkle = spark.twinkle && Math.sin(now * 0.027 + i) < -0.4 ? 0.32 : 1;
      ctx.globalAlpha = Math.max(0, spark.alpha * twinkle);
      ctx.strokeStyle = spark.color;
      ctx.fillStyle = spark.color;
      ctx.shadowColor = spark.color;
      ctx.shadowBlur = 0;
      ctx.lineWidth = Math.max(0.6, spark.size * 0.55);
      ctx.beginPath();
      ctx.moveTo(spark.previousX, spark.previousY);
      ctx.lineTo(spark.x, spark.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(spark.x, spark.y, spark.size * (0.55 + spark.alpha * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    window.requestAnimationFrame(animate);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });
  window.requestAnimationFrame(animate);
})();

// v3: Papai Noel correndo no início, contador de presentes e confete
(() => {
  const hs = document.getElementById("heroSanta");
  if (hs && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let f = 0; let vis = true; new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(hs); setInterval(() => { if (!vis || document.hidden) return; f = (f + 1) % 4; hs.src = runningFrames[f]; }, 140);
  }
  const boxes = [...document.querySelectorAll(".gift-box")];
  const count = document.getElementById("giftCount"), fin = document.getElementById("giftFinal");
  boxes.forEach((g) => g.addEventListener("click", () => {
    g.dataset.done = "1";
    const n = boxes.filter((x) => x.dataset.done).length;
    count.textContent = n < 3 ? `${n} de 3 presentes abertos. Faltam ${3 - n}.` : "Os três presentes foram abertos.";
    if (n === 3) fin.hidden = false;
    const r = g.getBoundingClientRect(), cols = ["#f5d991", "#e53a3d", "#fff0bd", "#2a8a5a"];
    for (let i = 0; i < 16; i++) {
      const c = document.createElement("i"); c.className = "confetti";
      c.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top}px;--dx:${(Math.random() - .5) * 240}px;--dy:${-60 - Math.random() * 130}px;background:${cols[i % 4]}`;
      document.body.appendChild(c); setTimeout(() => c.remove(), 1100);
    }
  }));
})();

// v5: varal de recordações com visualizador
(() => {
  const items = [...document.querySelectorAll(".polaroid button")], lb = document.getElementById("lightbox");
  if (!items.length || !lb) return;
  const im = lb.querySelector("img"), cap = lb.querySelector("figcaption"), ct = document.getElementById("lbCount");
  let cur = 0, sx = 0;
  const show = (i) => { cur = (i + items.length) % items.length; const b = items[cur]; im.src = b.dataset.full; im.alt = b.querySelector("img").alt; cap.textContent = b.dataset.cap; ct.textContent = `${cur + 1} de ${items.length}`; };
  const shut = () => { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); im.removeAttribute("src"); };
  items.forEach((b, i) => b.addEventListener("click", () => { show(i); lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); lb.querySelector(".lb-close").focus(); }));
  lb.querySelector(".lb-prev").onclick = () => show(cur - 1);
  lb.querySelector(".lb-next").onclick = () => show(cur + 1);
  lb.querySelector(".lb-close").onclick = shut;
  lb.addEventListener("click", (e) => { if (e.target === lb) shut(); });
  document.addEventListener("keydown", (e) => { if (!lb.classList.contains("open")) return; if (e.key === "Escape") shut(); if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
  lb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); });
  const rail = document.getElementById("photoLine");
  document.querySelectorAll(".rail-btn").forEach((b) => b.addEventListener("click", () => rail.scrollBy({ left: b.dataset.dir * 300, behavior: "smooth" })));
})();

// Desempenho: o varal só anima enquanto aparece na tela
(() => { const r = document.getElementById("photoLine"); if (r) new IntersectionObserver((e) => r.classList.toggle("live", e[0].isIntersecting), { rootMargin: "120px" }).observe(r); })();
