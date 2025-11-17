const emojiChoices = ["😊","😺","🤑","🦬", "😎", "🤖", "🐼", "🦊", "🐸", "🍕", "🌈", "⚡", "🎮","🤣","👀","👍","👎","👏","👊","👌","👈","👉","👆","👇","👋","👐","👑","👦","👧","👨","👩","👪","👫","👬","👭","👮","👯","👰","👳","👲","👴","👵","👶","👐","👑","👒","👓","👔","👕","👖","👗","👘","👚","👛","👜","👝","👞","👟","👠","👡","👢","👣","👤","👥","👦","👧","👨","👩","👪","👫","👬","👭","👮","👯","👰","👳","👲","👴","👵","👶"];
const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const BOT_EMOJI = "🤖";

const boardElement = document.getElementById("board");
const statusElement = document.getElementById("status");
const startButton = document.getElementById("startGame");
const resetButton = document.getElementById("resetBoard");
const player1Select = document.getElementById("player1Emoji");
const player2Select = document.getElementById("player2Emoji");
const botToggle = document.getElementById("botToggle");
const botToggleButton = document.getElementById("botToggleButton");
const score1Element = document.getElementById("score1");
const score2Element = document.getElementById("score2");
const drawsElement = document.getElementById("draws");
const emoji1Label = document.getElementById("emoji1Label");
const emoji2Label = document.getElementById("emoji2Label");

let boardState = Array(9).fill("");
let currentPlayer = 1;
let emojis = { 1: "😺", 2: "😎" };
let scores = { 1: 0, 2: 0, draw: 0 };
let isGameActive = false;
let isBotMode = false;
let isBotThinking = false;
let storedPlayer2Emoji = emojis[2];

function populateSelects() {
  emojiChoices.forEach((emoji) => {
    const option1 = document.createElement("option");
    option1.value = emoji;
    option1.textContent = emoji;
    player1Select.appendChild(option1);

    const option2 = document.createElement("option");
    option2.value = emoji;
    option2.textContent = emoji;
    player2Select.appendChild(option2);
  });
  player1Select.value = emojis[1];
  player2Select.value = emojis[2];
  updateEmojiLabels();
  syncBotModeUI();
}

function renderBoard() {
  boardElement.innerHTML = "";
  boardState.forEach((value, index) => {
    const button = document.createElement("button");
    button.className = "cell";
    button.type = "button";
    button.dataset.index = index;
    button.textContent = value;
    button.addEventListener("click", handleCellClick);
    boardElement.appendChild(button);
  });
}

function startGame() {
  isBotMode = botToggle.checked;
  const p1 = player1Select.value;
  const p2 = player2Select.value;
  if (!p1 || !p2) {
    statusElement.textContent = "Iltimos, har ikkala o'yinchi uchun emoji tanlang.";
    return;
  }
  if (p1 === p2) {
    statusElement.textContent = "Turli emojilarni tanlang, aks holda chalkash bo'ladi.";
    return;
  }
  emojis = { 1: p1, 2: isBotMode ? BOT_EMOJI : p2 };
  updateEmojiLabels();
  resetBoardState();
  isGameActive = true;
  currentPlayer = 1;
  isBotThinking = false;
  statusElement.textContent = isBotMode
    ? `Boshladik! Siz (${emojis[1]}) birinchi bo'lasiz.`
    : `Navbat: 1-o'yinchi (${emojis[1]})`;
}

function resetBoardState(keepStatus = false) {
  boardState = Array(9).fill("");
  Array.from(boardElement.children).forEach((cell) => {
    cell.textContent = "";
    cell.classList.remove("winner");
    cell.disabled = false;
  });
  isBotThinking = false;
  if (!keepStatus) {
    statusElement.textContent = "Emoji tanlang va \"Boshlash\" tugmasini bosing.";
  }
}

function handleCellClick(event) {
  const index = Number(event.currentTarget.dataset.index);
  if (
    !isGameActive ||
    boardState[index] ||
    (isBotMode && currentPlayer === 2) ||
    isBotThinking
  ) {
    return;
  }
  playTurn(index);
}

function playTurn(index) {
  placeEmoji(index, currentPlayer);
  if (checkForRoundEnd()) {
    return;
  }
  switchPlayer();
}

function switchPlayer() {
  currentPlayer = currentPlayer === 1 ? 2 : 1;
  if (isBotMode && currentPlayer === 2) {
    queueBotMove();
  } else {
    statusElement.textContent = `Navbat: ${currentPlayer}-o'yinchi (${emojis[currentPlayer]})`;
  }
}

function queueBotMove() {
  isBotThinking = true;
  statusElement.textContent = "Bot o'ylamoqda...";
  setTimeout(() => {
    if (!isGameActive) {
      isBotThinking = false;
      return;
    }
    const move = chooseBotMove();
    if (move === null) {
      isBotThinking = false;
      return;
    }
    placeEmoji(move, 2);
    if (checkForRoundEnd()) {
      isBotThinking = false;
      return;
    }
    isBotThinking = false;
    switchPlayer();
  }, 600);
}

function placeEmoji(index, player) {
  boardState[index] = emojis[player];
  const cell = boardElement.children[index];
  if (cell) {
    cell.textContent = emojis[player];
    cell.disabled = true;
  }
}

function checkForRoundEnd() {
  const winner = detectWinner();
  if (winner) {
    finishGame(winner);
    return true;
  }
  if (boardState.every((cell) => cell)) {
    scores.draw += 1;
    drawsElement.textContent = scores.draw;
    statusElement.textContent = "Durang! Yangi o'yin uchun \"Boshlash\" bosing.";
    isGameActive = false;
    disableBoard();
    return true;
  }
  return false;
}

function detectWinner() {
  for (const [a, b, c] of winningLines) {
    if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
      return { player: boardState[a] === emojis[1] ? 1 : 2, line: [a, b, c] };
    }
  }
  return null;
}

function finishGame({ player, line }) {
  scores[player] += 1;
  score1Element.textContent = scores[1];
  score2Element.textContent = scores[2];
  isGameActive = false;
  const isBotWinner = isBotMode && player === 2;
  statusElement.textContent = isBotWinner
    ? "Bot g'olib bo'ldi! 🤖"
    : `${player}-o'yinchi g'olib! 🎉`;
  highlightWinners(line);
  disableBoard();
}

function highlightWinners(indices) {
  indices.forEach((index) => {
    boardElement.children[index].classList.add("winner");
  });
}

function disableBoard() {
  Array.from(boardElement.children).forEach((cell) => {
    cell.disabled = true;
  });
}

function chooseBotMove() {
  const winMove = findCriticalMove(emojis[2]);
  if (winMove !== null) return winMove;

  const blockMove = findCriticalMove(emojis[1]);
  if (blockMove !== null) return blockMove;

  if (!boardState[4]) return 4;

  const corners = [0, 2, 6, 8].filter((index) => !boardState[index]);
  if (corners.length) {
    return corners[Math.floor(Math.random() * corners.length)];
  }

  const remaining = boardState
    .map((value, idx) => (value ? null : idx))
    .filter((idx) => idx !== null);
  return remaining.length ? remaining[Math.floor(Math.random() * remaining.length)] : null;
}

function findCriticalMove(targetEmoji) {
  for (const [a, b, c] of winningLines) {
    const line = [a, b, c];
    const marks = line.map((index) => boardState[index]);
    const filled = marks.filter((mark) => mark === targetEmoji).length;
    const emptyIndices = line.filter((index) => !boardState[index]);
    if (filled === 2 && emptyIndices.length === 1) {
      return emptyIndices[0];
    }
  }
  return null;
}

startButton.addEventListener("click", startGame);
resetButton.addEventListener("click", () => {
  resetBoardState(true);
  isGameActive = false;
  statusElement.textContent = "Maydon tozalandi. \"Boshlash\" tugmasini bosing.";
});

player1Select.addEventListener("change", () => {
  updateEmojiLabels();
});

player2Select.addEventListener("change", () => {
  updateEmojiLabels();
});

botToggleButton.addEventListener("click", () => {
  botToggle.checked = !botToggle.checked;
  syncBotModeUI();
});

botToggle.addEventListener("change", syncBotModeUI);

populateSelects();
renderBoard();
syncBotModeUI();

function updateEmojiLabels() {
  emoji1Label.textContent = player1Select.value || emojis[1];
  emoji2Label.textContent = player2Select.value || emojis[2];
}

function syncBotModeUI() {
  const enabled = botToggle.checked;
  if (enabled) {
    storedPlayer2Emoji = player2Select.value || storedPlayer2Emoji;
    player2Select.value = BOT_EMOJI;
    player2Select.disabled = true;
  } else {
    player2Select.disabled = false;
    player2Select.value = storedPlayer2Emoji || emojis[2];
  }
  botToggleButton.classList.toggle("active", enabled);
  botToggleButton.setAttribute("aria-pressed", enabled);
  updateEmojiLabels();
}
