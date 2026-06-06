const PASSCODE = "2025";

const lockScreen = document.getElementById("lockScreen");
const heartScreen = document.getElementById("heartScreen");
const pinForm = document.getElementById("pinForm");
const pinBoxes = Array.from(document.querySelectorAll(".pin-box"));
const lockMessage = document.getElementById("lockMessage");
const audio = document.getElementById("bgMusic");
const canvas = document.getElementById("heartCanvas");
const ctx = canvas.getContext("2d");

let animationId = null;
let particles = [];
let hueShift = 0;

function readPin() {
  return pinBoxes.map((input) => input.value).join("");
}

function setMessage(text, isError = false) {
  lockMessage.textContent = text;
  lockMessage.classList.toggle("error", isError);
}

function unlockExperience() {
  lockScreen.classList.add("is-hiding");
  heartScreen.classList.add("active");
  heartScreen.setAttribute("aria-hidden", "false");

  audio.play().catch(() => {
    setMessage("El audio no pudo iniciar automaticamente. Toca la pagina luego de abrir.");
  });

  resizeCanvas();
  createHeartParticles();
  animateHeart();

  window.setTimeout(() => {
    lockScreen.classList.remove("active");
    lockScreen.style.display = "none";
  }, 900);
}

function moveFocus(index, direction) {
  const next = pinBoxes[index + direction];
  if (next) {
    next.focus();
    next.select();
  }
}

pinBoxes.forEach((input, index) => {
  input.addEventListener("input", (event) => {
    event.target.value = event.target.value.replace(/\D/g, "").slice(0, 1);
    if (event.target.value && index < pinBoxes.length - 1) {
      moveFocus(index, 1);
    }
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Backspace" && !event.target.value && index > 0) {
      moveFocus(index, -1);
    }

    if (event.key === "ArrowLeft") {
      moveFocus(index, -1);
    }

    if (event.key === "ArrowRight") {
      moveFocus(index, 1);
    }
  });

  input.addEventListener("focus", () => input.select());
});

pinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const entered = readPin();

  if (entered === PASSCODE) {
    setMessage("Clave correcta. Abriendo...");
    unlockExperience();
    return;
  }

  setMessage("Clave incorrecta. Intenta otra vez.", true);
  pinBoxes.forEach((input) => {
    input.value = "";
  });
  pinBoxes[0].focus();
});

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * ratio;
  canvas.height = rect.height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function heartPoint(t, scale) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);

  return {
    x: x * scale,
    y: -y * scale
  };
}

function createHeartParticles() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const centerX = width / 2;
  const centerY = height / 2 + 18;
  const scale = Math.min(width, height) / 42;

  particles = [];

  for (let i = 0; i < 760; i += 1) {
    const t = (Math.PI * 2 * i) / 760;
    const target = heartPoint(t, scale);
    const spread = 0.7 + Math.random() * 0.75;
    particles.push({
      text: "I love u",
      targetX: centerX + target.x * spread + (Math.random() - 0.5) * 10,
      targetY: centerY + target.y * spread + (Math.random() - 0.5) * 10,
      x: Math.random() * width,
      y: height + Math.random() * height * 0.4,
      alpha: 0.22 + Math.random() * 0.65,
      size: 10 + Math.random() * 8,
      speed: 0.016 + Math.random() * 0.016,
      wobble: Math.random() * Math.PI * 2
    });
  }
}

function animateHeart() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  ctx.clearRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    width / 2,
    height / 2,
    20,
    width / 2,
    height / 2,
    Math.max(width, height) / 2
  );
  glow.addColorStop(0, "rgba(255, 90, 126, 0.16)");
  glow.addColorStop(1, "rgba(255, 90, 126, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  hueShift += 0.004;

  particles.forEach((particle) => {
    particle.x += (particle.targetX - particle.x) * particle.speed;
    particle.y += (particle.targetY - particle.y) * particle.speed;
    particle.wobble += 0.04;

    const pulse = 0.6 + Math.sin(hueShift * 8 + particle.wobble) * 0.4;
    ctx.font = `${particle.size}px Poppins`;
    ctx.fillStyle = `rgba(255, ${42 + pulse * 36}, ${92 + pulse * 50}, ${particle.alpha})`;
    ctx.fillText(
      particle.text,
      particle.x + Math.cos(particle.wobble) * 2.4,
      particle.y + Math.sin(particle.wobble) * 2.2
    );
  });

  animationId = window.requestAnimationFrame(animateHeart);
}

window.addEventListener("resize", () => {
  if (!heartScreen.classList.contains("active")) {
    return;
  }

  resizeCanvas();
  createHeartParticles();
});

pinBoxes[0].focus();

window.addEventListener("beforeunload", () => {
  if (animationId) {
    window.cancelAnimationFrame(animationId);
  }
});
