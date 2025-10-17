const choices = document.querySelectorAll(".choices img");
const opponentBox = document.getElementById("opponent-choice");
const resultText = document.getElementById("result");
const restartBtn = document.getElementById("restart");

const winsEl = document.getElementById("wins");
const lossesEl = document.getElementById("losses");
const drawsEl = document.getElementById("draws");

const options = ["rock", "paper", "scissors"];
const icons = {
  rock: "🗿",
  paper: "📃",
  scissors: "✂️"
};

let scores = { wins: 0, losses: 0, draws: 0 };

let playerRounds = 0;
let opponentRounds = 0;

const overlay = document.getElementById("overlay");
const overlayText = document.getElementById("overlay-text");
const newGameBtn = document.getElementById("newGameBtn");
const effectCanvas = document.getElementById("effectCanvas");
const ctx = effectCanvas.getContext("2d");

// Reset gomb
newGameBtn.addEventListener("click", () => {
  overlay.classList.add("hidden");
  scores = { wins: 0, losses: 0, draws: 0 };
  updateScores();
  opponentBox.textContent = "";
  resultText.textContent = "";
  playerRounds = 0;
  opponentRounds = 0;
  restartBtn.disabled = true;
  ctx.clearRect(0,0,effectCanvas.width,effectCanvas.height);
});

choices.forEach(choice => {
  choice.addEventListener("click", () => {
    if (restartBtn.disabled === false) return; // csak új körnél enged kattintani
    const playerChoice = choice.dataset.choice;
    spinOpponent(playerChoice);
  });
});

function spinOpponent(playerChoice) {
  let i = 0;
  const spinInterval = setInterval(() => {
    opponentBox.textContent = icons[options[i % 3]];
    i++;
  }, 100);

  setTimeout(() => {
    clearInterval(spinInterval);
    const opponentChoice = options[Math.floor(Math.random() * 3)];
    opponentBox.textContent = icons[opponentChoice];
    showResult(playerChoice, opponentChoice);
    restartBtn.disabled = false;
  }, 2000);
}

function showResult(player, opponent) {
  let result = "";
  let color = "";
  let animClass = "";
  
  if (player === opponent) {
    result = "Döntetlen!";
    color = "orange";
    scores.draws++;
  } else if (
    (player === "rock" && opponent === "scissors") ||
    (player === "paper" && opponent === "rock") ||
    (player === "scissors" && opponent === "paper")
  ) {
    result = "Nyertél! 🎉";
    color = "limegreen";
    animClass = "win";
    scores.wins++;
  } else {
    result = "Vesztettél! 😢";
    color = "crimson";
    animClass = "lose";
    scores.losses++;
  }

  resultText.textContent = result;
  resultText.style.color = color;

  resultText.classList.remove("show","win","lose");
  void resultText.offsetWidth;
  resultText.classList.add("show");
  if(animClass) resultText.classList.add(animClass);

  updateScores();

  if (result.includes("Nyertél")) {
    playerRounds++;
  } else if (result.includes("Vesztettél")) {
    opponentRounds++;
  }

  if (playerRounds === 3 || opponentRounds === 3) {
    endMatch(playerRounds === 3);
  }
}

function updateScores() {
  winsEl.textContent = scores.wins;
  lossesEl.textContent = scores.losses;
  drawsEl.textContent = scores.draws;
}

restartBtn.addEventListener("click", () => {
  opponentBox.textContent = "";
  resultText.textContent = "";
  restartBtn.disabled = true;
});


function endMatch(playerWon) {
  overlay.classList.remove("hidden");
  overlayText.textContent = playerWon
    ? "🎉 Gratulálok, te vagy a Kő-Papír-Olló bajnok!"
    : "😢 Sajnos ez most nem sikerült.";

  // Effektus
  runEffect(playerWon);
}

function runEffect(win) {
  effectCanvas.width = window.innerWidth;
  effectCanvas.height = window.innerHeight;

  const particles = [];
  const colors = win
    ? ["#ff0","#f0f","#0ff","#0f0","#fc0","#f66"]
    : ["#00f","#09f","#0cf","#08f"];

  if (win) {
    // Folyamatos konfetti: random helyről, időközönként
    let confettiInterval = setInterval(() => {
      for (let i = 0; i < 10; i++) {
        const fromX = Math.random() * effectCanvas.width;
        particles.push({
          x: fromX,
          y: effectCanvas.height + 10,
          vx: (Math.random() - 0.5) * 6,
          vy: -(Math.random() * 10 + 8),
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 10,
          size: Math.random() * 6 + 4,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }, Math.random() * 400 + 100); // 100–500ms között

    // 5 másodperc után állítsuk le a lövéseket
    setTimeout(() => clearInterval(confettiInterval), 500000);

  } else {
    // Vesztes eset: esőcseppek a tetejéről
    for (let i = 0; i < 100; i++) {
      particles.push({
        x: Math.random() * effectCanvas.width,
        y: Math.random() * -effectCanvas.height,
        vx: (Math.random() - 0.5) * 2,
        vy: Math.random() * 2 + 2,
        size: 5,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function animate() {
    ctx.clearRect(0, 0, effectCanvas.width, effectCanvas.height);

    for (let p of particles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.rotation !== undefined) {
        ctx.rotate((p.rotation * Math.PI) / 180);
      }
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();

      p.x += p.vx;
      p.y += p.vy;

      if (win) {
        p.vy += 0.4; // gravitáció
        p.rotation += p.rotationSpeed;
      } else {
        if (p.y > effectCanvas.height) p.y = -10;
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}


const helpBtn = document.getElementById("helpBtn");
const helpModal = document.getElementById("helpModal");
const closeHelp = document.getElementById("closeHelp");

helpBtn.addEventListener("click", () => {
  helpModal.classList.remove("hidden");
});

closeHelp.addEventListener("click", () => {
  helpModal.classList.add("hidden");
});

window.addEventListener("click", (e) => {
  if (e.target === helpModal) {
    helpModal.classList.add("hidden");
  }
});
