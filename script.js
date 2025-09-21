let quizData = [];
let currentQuestion = 0;
let score = 0;
let timeLeft = 15;
let timer;

const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("next-btn");
const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("time");

const setupScreen = document.getElementById("setup-screen");
const quizContainer = document.getElementById("quiz-container");
const startBtn = document.getElementById("start-btn");

// Start quiz with selected category & difficulty
startBtn.addEventListener("click", async () => {
  const category = document.getElementById("category").value;
  const difficulty = document.getElementById("difficulty").value;

  await fetchQuiz(category, difficulty);

  setupScreen.classList.add("hidden");
  quizContainer.classList.remove("hidden");
});

// Fetch quiz data from Open Trivia DB
async function fetchQuiz(category, difficulty) {
  try {
    const response = await fetch(
      `https://opentdb.com/api.php?amount=5&category=${category}&difficulty=${difficulty}&type=multiple`
    );
    const data = await response.json();
    quizData = data.results.map(q => ({
      question: decodeHTML(q.question),
      options: shuffle([...q.incorrect_answers.map(decodeHTML), decodeHTML(q.correct_answer)]),
      answer: decodeHTML(q.correct_answer)
    }));
    currentQuestion = 0;
    score = 0;
    loadQuestion();
  } catch (error) {
    questionEl.textContent = "⚠️ Failed to load questions. Check internet connection.";
  }
}

// Decode HTML entities
function decodeHTML(str) {
  const txt = document.createElement("textarea");
  txt.innerHTML = str;
  return txt.value;
}

// Shuffle options
function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

function loadQuestion() {
  clearInterval(timer);
  timeLeft = 15;
  timerEl.textContent = timeLeft;
  startTimer();

  const question = quizData[currentQuestion];
  questionEl.textContent = question.question;
  optionsEl.innerHTML = "";

  question.options.forEach(option => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.textContent = option;
    button.classList.add("option-btn");
    button.onclick = () => checkAnswer(button, question.answer);
    li.appendChild(button);
    optionsEl.appendChild(li);
  });
}

function checkAnswer(button, correctAnswer) {
  clearInterval(timer);
  const buttons = document.querySelectorAll(".option-btn");

  buttons.forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === correctAnswer) {
      btn.classList.add("correct");
    } else if (btn === button) {
      btn.classList.add("wrong");
    }
  });

  if (button.textContent === correctAnswer) {
    score++;
  }
}

function startTimer() {
  timer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = timeLeft;

    if (timeLeft <= 0) {
      clearInterval(timer);
      nextQuestion();
    }
  }, 1000);
}

function nextQuestion() {
  currentQuestion++;
  if (currentQuestion < quizData.length) {
    loadQuestion();
  } else {
    showScore();
  }
}

function showScore() {
  questionEl.textContent = "🎉 Quiz Finished!";
  optionsEl.innerHTML = "";
  nextBtn.style.display = "none";
  document.getElementById("timer").style.display = "none";
  scoreEl.textContent = `✅ Your Score: ${score} / ${quizData.length}`;
}

nextBtn.addEventListener("click", nextQuestion);
