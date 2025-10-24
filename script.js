const gridWidth = 20;
const gridHeight = 10;
const gridItem = 200;
const bomb = 20;

let classement = JSON.parse(localStorage.getItem("classement")) || [];

let bombCount = bomb;
let timeCount = 0;

let timer = null;

window.onload = function () {
  getClassement();
  startGame();
};

function startGame() {
  stopTimer();
  timeCount = 0;
  updateTimeCount();

  const compteur = document.getElementById("bomb-count");
  compteur.innerHTML = "";
  bombCount = bomb;
  createBombCount();

  const gridContainer = document.getElementById("grid");
  gridContainer.innerHTML = "";
  createGrid(gridItem);

  startTimer();
}

function updateTimeCount() {
  const count = document.getElementById("time-count");

  let min = Math.floor(timeCount / 60);
  let sec = timeCount % 60;

  count.textContent =
    String(min).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
}

function startTimer() {
  if (timer) return;
  timer = setInterval(() => {
    timeCount++;
    updateTimeCount();
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
}

function resetTimer() {
  stopTimer();
  timeCount = 0;
  updateTimeCount();
}

function createBombCount() {
  const compteur = document.getElementById("bomb-count");

  let count = document.createElement("p");
  count.className = "bomb-count";
  count.textContent = `💣 ${bombCount}`;

  compteur.appendChild(count);
}

function createGrid(itemNumber) {
  let bombPosition = new Set();

  while (bombPosition.size < bomb) {
    const randomIndex = Math.floor(Math.random() * itemNumber);
    bombPosition.add(randomIndex);
  }

  for (let i = 0; i < itemNumber; i++) {
    const gridContainer = document.getElementById("grid");
    const newItem = document.createElement("div");
    newItem.className = "grid-item";

    if (bombPosition.has(i)) {
      newItem.textContent = "💣";
      newItem.id = "bomb";
      newItem.classList.add("bomb");
    } else {
      let neighborPosition = getNeighbors(i);
      let bombNumber = neighborPosition.filter((val) => bombPosition.has(val));

      if (bombNumber.length > 0) {
        newItem.textContent = bombNumber.length;
        newItem.classList.add(`num-${bombNumber.length}`);
      } else {
        newItem.textContent = "";
      }
    }

    newItem.setAttribute("data-index", i);

    newItem.addEventListener("contextmenu", function (e) {
      e.preventDefault();

      if (this.classList.contains("revealed")) return;

      if (this.classList.contains("flag")) return removeFlag(this);

      addFlag(this);

      checkWin();
    });

    newItem.addEventListener("click", function () {
      if (
        this.classList.contains("revealed") ||
        this.classList.contains("flag")
      )
        return;

      if (this.id === "bomb") {
        this.classList.add("revealed");
        bombReveal();
        return;
      }

      if (this.textContent === "") {
        const index = parseInt(this.getAttribute("data-index"));
        revealEmpty(index, bombPosition);
      } else {
        this.classList.add("revealed");
      }

      checkWin();
    });

    gridContainer.appendChild(newItem);

    checkWin();
  }
}

function revealEmpty(index, bombPosition) {
  const gridContainer = document.getElementById("grid");
  const cell = gridContainer.children[index];

  if (
    !cell ||
    cell.classList.contains("revealed") ||
    cell.classList.contains("flag")
  )
    return;

  cell.classList.add("revealed");

  if (cell.textContent === "") {
    const neighbors = getNeighbors(index);
    neighbors.forEach((neighborIndex) =>
      revealEmpty(neighborIndex, bombPosition)
    );
  }
}

function getNeighbors(index) {
  const neighbors = [];
  const row = Math.floor(index / gridWidth);
  const col = index % gridWidth;

  const directions = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ];

  for (const [dr, dc] of directions) {
    const newRow = row + dr;
    const newCol = col + dc;

    if (
      newRow >= 0 &&
      newRow < gridHeight &&
      newCol >= 0 &&
      newCol < gridWidth
    ) {
      neighbors.push(newRow * gridWidth + newCol);
    }
  }

  return neighbors;
}

function increaseBombCount() {
  const compteur = document.getElementById("bomb-count");
  compteur.innerHTML = "";
  bombCount += 1;
  createBombCount();
}

function decreaseBombCount() {
  const compteur = document.getElementById("bomb-count");
  compteur.innerHTML = "";
  bombCount -= 1;
  createBombCount();
}

function addFlag(element) {
  if (!element.dataset.originalContent) {
    element.dataset.originalContent = element.innerHTML;
  }

  element.innerHTML = "";
  element.classList.add("flag");

  let flag = document.createElement("span");
  flag.textContent = "🏳️";

  element.appendChild(flag);
  decreaseBombCount();
}

function removeFlag(element) {
  element.innerHTML = "";
  element.classList.remove("flag");

  if (element.dataset.originalContent !== undefined) {
    element.innerHTML = element.dataset.originalContent;
  }

  increaseBombCount();
}

function bombReveal() {
  showGameOver();
}

function showGameOver() {
  const overlay = document.createElement("div");
  overlay.className = "game-over-overlay";

  const box = document.createElement("div");
  box.className = "game-over-box";

  const message = document.createElement("h2");
  message.textContent = "💥 Game Over 💥";

  const button = document.createElement("button");
  button.textContent = "Rejouer";
  button.addEventListener("click", () => {
    overlay.remove();
    startGame();
  });

  box.appendChild(message);
  box.appendChild(button);
  overlay.appendChild(box);
  document.body.appendChild(overlay);

  stopTimer();
}

function checkWin() {
  const gridContainer = document.getElementById("grid");
  const cells = Array.from(gridContainer.children);

  const allRevealedOrFlagged = cells.every(
    (cell) =>
      cell.classList.contains("revealed") || cell.classList.contains("flag")
  );

  if (bombCount === 0 && allRevealedOrFlagged) {
    showWin();
  }
}

function showWin() {
  const overlay = document.createElement("div");
  overlay.className = "game-over-overlay";

  const box = document.createElement("div");
  box.className = "game-over-box";

  const title = document.createElement("h2");
  title.textContent = "🎉 Vous avez gagné 🎉";

  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.placeholder = "Entrez votre nom";
  nameInput.style.padding = "10px";
  nameInput.style.fontSize = "1em";
  nameInput.style.marginBottom = "20px";
  nameInput.style.border = "2px solid #ff4d00";
  nameInput.style.borderRadius = "5px";

  const button = document.createElement("button");
  button.textContent = "Enregistrer et rejouer";
  button.addEventListener("click", () => {
    let playerName = nameInput.value || "Anonyme";
    saveScore(playerName, timeCount);
    overlay.remove();
    getClassement();
    startGame();
  });

  box.appendChild(title);
  box.appendChild(nameInput);
  box.appendChild(button);
  overlay.appendChild(box);
  document.body.appendChild(overlay);

  stopTimer();
}

function saveScore(name, time) {
  let classement = JSON.parse(localStorage.getItem("classement")) || [];

  classement.push({ name, time });
  classement.sort((a, b) => a.time - b.time);

  classement = classement.slice(0, 10);

  localStorage.setItem("classement", JSON.stringify(classement));
}

function getClassement() {
  const scoreDiv = document.querySelector(".score");
  classement = JSON.parse(localStorage.getItem("classement")) || [];

  scoreDiv.innerHTML = "<h2>Classement</h2>";

  const ul = document.createElement("ul");
  ul.style.listStyle = "none";
  ul.style.padding = "0";
  ul.style.margin = "0";
  ul.style.marginTop = "20px";

  classement.forEach((entry, index) => {
    const li = document.createElement("li");
    li.style.padding = "7px";
    li.style.marginLeft = "40px";
    li.style.display = "flex";
    li.style.alignItems = "center"; // centre verticalement
    li.style.justifyContent = "left"; // centre horizontalement
    li.style.gap = "20px"; // espace entre cercle et texte

    // Couleur du cercle selon la place
    let circleColor;
    if (index === 0) circleColor = "gold";
    else if (index === 1) circleColor = "silver";
    else circleColor = "orange";

    // Cercle avec chiffre
    const placeSpan = document.createElement("span");
    placeSpan.textContent = index + 1;
    placeSpan.style.display = "flex";
    placeSpan.style.justifyContent = "center";
    placeSpan.style.alignItems = "center";
    placeSpan.style.width = "25px";
    placeSpan.style.height = "25px";
    placeSpan.style.borderRadius = "70%";
    placeSpan.style.backgroundColor = circleColor;
    placeSpan.style.color = "#ffffffff";
    placeSpan.style.fontWeight = "bold";

    // Nom et temps centré
    const textSpan = document.createElement("span");
    textSpan.textContent = `${entry.name} - ${formatTime(entry.time)}`;
    textSpan.style.color = "#ff4d00";
    textSpan.style.textAlign = "center";
    textSpan.style.fontWeight = "bold";
    textSpan.style.fontSize = "20px";

    li.appendChild(placeSpan);
    li.appendChild(textSpan);
    ul.appendChild(li);
  });

  scoreDiv.appendChild(ul);
}

function formatTime(time) {
  const min = Math.floor(time / 60);
  const sec = time % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
