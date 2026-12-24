// ========================================
// INTERVAI 2.0 - COMPLETE SCRIPT
// ========================================

const API_URL = "https://interview-ai-backend-20oq.onrender.com/evaluate";

const $ = id => document.getElementById(id);

const startBtn = $("startBtn");
const heroStartBtn = $("heroStartBtn");
const endBtn = $("endBtn");
const nextBtn = $("nextBtn");
const submitBtn = $("submitBtn");
const micBtn = $("micBtn");

const category = $("category");
const difficulty = $("difficulty");
const timerDuration = $("timerDuration");
const question = $("question");
const answer = $("answer");
const feedback = $("feedback");

const questions = {
    "HR": [
        "Tell me about yourself.",
        "What are your strengths and weaknesses?",
        "Why should we hire you?",
        "Where do you see yourself in five years?",
        "How do you handle challenges?"
    ],
    "Technical": [
        "What is a HashSet in Java? Explain with an example.",
        "What is the difference between a compiler and an interpreter?",
        "What is a data structure?",
        "Explain the difference between an array and a linked list.",
        "What is an algorithm?"
    ],
    "Java": [
        "What is Java?",
        "Explain inheritance with an example.",
        "What is polymorphism?",
        "What is the difference between JDK, JRE and JVM?",
        "What is an interface in Java?"
    ],
    "C Programming": [
        "What is a pointer in C?",
        "What is an array?",
        "Explain while and do-while loops.",
        "What is a function in C?",
        "What is the difference between structure and union?"
    ]
};

// SESSION DATA

let selectedQuestions = [];
let currentQuestion = 0;
let scores = [];
let interviewActive = false;
let evaluating = false;
let timerInterval = null;
let remainingTime = 300;
let recognition = null;
let listening = false;

// USER DATA

const STORAGE_KEY = "intervAI_user_progress";

function loadProgress() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
            xp: 0,
            completed: 0,
            streak: 0,
            lastPracticeDate: "",
            history: []
        };
    } catch {
        return {
            xp: 0,
            completed: 0,
            streak: 0,
            lastPracticeDate: "",
            history: []
        };
    }
}

let userProgress = loadProgress();

function saveProgress() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userProgress));
}

// ========================================
// USER STATISTICS
// ========================================

function updateStats() {
    $("xpValue").textContent = userProgress.xp;
    $("topXP").textContent = userProgress.xp;
    $("streakValue").textContent = userProgress.streak;
    $("completedValue").textContent = userProgress.completed;
    $("levelValue").textContent =
        Math.floor(userProgress.xp / 200) + 1;

    updateAchievements();
    updateHistory();
}

function updateAchievements() {
    const badges = [
        ["🎯", "First Interview", userProgress.completed >= 1],
        ["⭐", "Getting Started", userProgress.completed >= 3],
        ["🏆", "Interview Pro", userProgress.completed >= 5],
        ["⚡", "XP Collector", userProgress.xp >= 200],
        ["🔥", "Consistency", userProgress.streak >= 3]
    ];

    $("badgeCollection").innerHTML = badges.map(b => `
        <div class="achievement-card" style="opacity:${b[2] ? 1 : 0.45}">
            ${b[0]} ${b[1]} ${b[2] ? "✓" : "🔒"}
        </div>
    `).join("");
}

function updateHistory() {
    const history = userProgress.history;

    if (!history.length) {
        $("historyList").innerHTML =
            "<p>No practice sessions yet.</p>";
        $("analyticsSummary").textContent =
            "Start your first interview to see your progress.";
        return;
    }

    const average = Math.round(
        history.reduce((sum, item) => sum + item.score, 0) /
        history.length
    );

    $("analyticsSummary").textContent =
        `Completed ${userProgress.completed} interviews. Average score: ${average}%.`;

    $("historyList").innerHTML = history.slice(0, 5).map(item => `
        <div class="history-item">
            <strong>${item.category}</strong> · ${item.difficulty}
            · Score: ${item.score}%
            <br><small>${item.date}</small>
        </div>
    `).join("");
}

// ========================================
// TIMER
// ========================================

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function updateTimer() {
    $("sessionTimer").textContent = formatTime(remainingTime);
}

function startTimer() {
    clearInterval(timerInterval);

    remainingTime = Number(timerDuration.value) * 60;
    updateTimer();

    timerInterval = setInterval(() => {
        if (!interviewActive) return;

        remainingTime--;
        updateTimer();

        if (remainingTime <= 0) {
            clearInterval(timerInterval);
            endInterview();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

// ========================================
// QUESTION PROGRESS
// ========================================

function updateProgress() {
    const total = selectedQuestions.length || 5;
    const completed = currentQuestion;
    const percent = completed / total * 100;

    $("progressText").textContent = `${completed}/${total}`;

    $("progressCircle").style.background =
        `conic-gradient(#39e6a0 ${percent}%, #087df5 ${percent}%)`;
}

// ========================================
// VOICE QUESTION
// ========================================

function speak(text) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-IN";
    speech.rate = 0.9;

    window.speechSynthesis.speak(speech);
}

// ========================================
// RESET SCORES
// ========================================

function resetScores() {
    $("overallScore").textContent = "0%";

    document.querySelectorAll(".score-fill").forEach(bar => {
        bar.style.width = "0%";
    });

    [
        "relevanceValue",
        "clarityValue",
        "completeValue",
        "communicationValue"
    ].forEach(id => {
        $(id).textContent = "0%";
    });

    document.querySelector(".score-circle").style.background =
        "conic-gradient(#35e7a1 0deg, #183c68 0deg)";
}

// ========================================
// DISPLAY QUESTION
// ========================================

function displayQuestion() {
    if (currentQuestion >= selectedQuestions.length) {
        completeInterview();
        return;
    }

    question.textContent = selectedQuestions[currentQuestion];

    answer.value = "";
    $("wordCount").textContent = "0 / 500";
    $("voiceStatus").textContent = "Ready to practice";
    feedback.textContent = "";

    submitBtn.disabled = false;
    nextBtn.disabled = false;

    updateProgress();
    speak(selectedQuestions[currentQuestion]);
}

// ========================================
// START INTERVIEW
// ========================================

function startInterview() {
    stopTimer();

    if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
    }

    selectedQuestions = [...questions[category.value]];
    currentQuestion = 0;
    scores = [];

    interviewActive = true;
    evaluating = false;

    answer.value = "";
    feedback.textContent = "";
    $("dashboard").textContent = "";
    $("suggestionText").textContent =
        "Your feedback will appear here.";

    $("resultTitle").textContent = "Your Interview Results";
    $("resultMessage").textContent =
        "Complete a practice session to see your scores!";

    $("wordCount").textContent = "0 / 500";

    resetScores();
    displayQuestion();
    startTimer();

    $("practice").scrollIntoView({ behavior: "smooth" });
}

// ========================================
// SCORE CONVERSION
// ========================================

function toPercent(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) return 0;

    return Math.max(0, Math.min(100,
        Math.round(number <= 10 ? number * 10 : number)
    ));
}

function updateScorePanel(raw) {
    const result = {
        relevance: toPercent(raw.relevance),
        clarity: toPercent(raw.clarity),
        completeness: toPercent(raw.completeness ?? raw.concept),
        communication: toPercent(raw.communication),
        overall: toPercent(raw.overall)
    };

    $("overallScore").textContent = result.overall + "%";

    const fields = [
        ["relevance", "relevanceValue"],
        ["clarity", "clarityValue"],
        ["completeness", "completeValue"],
        ["communication", "communicationValue"]
    ];

    fields.forEach(([key, id]) => {
        document.querySelector("." + (
            key === "completeness" ? "complete" : key
        )).style.width = result[key] + "%";

        $(id).textContent = result[key] + "%";
    });

    document.querySelector(".score-circle").style.background =
        `conic-gradient(#35e7a1 ${result.overall * 3.6}deg, #183c68 0deg)`;

    return result;
}

// ========================================
// EVALUATE ANSWER
// ========================================

async function evaluateAnswer() {
    if (!interviewActive || evaluating) return;

    const userAnswer = answer.value.trim();

    if (userAnswer.length < 5) {
        feedback.textContent =
            "Please enter a more detailed answer.";
        return;
    }

    evaluating = true;
    submitBtn.disabled = true;
    feedback.textContent = "⏳ Evaluating your answer...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: selectedQuestions[currentQuestion],
                answer: userAnswer,
                category: category.value,
                difficulty: difficulty.value
            })
        });

        if (!response.ok) {
            throw new Error("Backend error: " + response.status);
        }

        const data = await response.json();

        if (!data.scores) {
            throw new Error("Backend did not return scores.");
        }

        const result = updateScorePanel(data.scores);
        scores.push(result);

        feedback.textContent =
            data.feedback || "Answer evaluated successfully.";

        $("suggestionText").textContent =
            data.suggestions || "Keep practising with clear examples.";

        $("resultTitle").textContent = "Answer Evaluated!";
        $("resultMessage").textContent =
            "Your latest answer scores are displayed.";

        evaluating = false;
        submitBtn.disabled = false;

        // Do not auto-advance: the user controls Next.
        nextBtn.disabled = false;

    } catch (error) {
        console.error(error);

        feedback.textContent =
            "Evaluation failed. Check your internet connection or backend.";

        evaluating = false;
        submitBtn.disabled = false;
    }
}

// ========================================
// NEXT QUESTION
// ========================================

function nextQuestion() {
    if (!interviewActive || evaluating) return;

    if (scores.length <= currentQuestion) {
        feedback.textContent =
            "Please submit your answer before moving to the next question.";
        return;
    }

    currentQuestion++;

    if (currentQuestion >= selectedQuestions.length) {
        completeInterview();
    } else {
        displayQuestion();
    }
}

// ========================================
// SAVE SESSION
// ========================================

function saveCompletedSession(score) {
    const today = new Date().toLocaleDateString("en-CA");

    if (userProgress.lastPracticeDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        const yesterdayString =
            yesterday.toLocaleDateString("en-CA");

        userProgress.streak =
            userProgress.lastPracticeDate === yesterdayString
                ? userProgress.streak + 1
                : 1;

        userProgress.lastPracticeDate = today;
    }

    userProgress.completed++;

    const earnedXP = 50 + Math.round(score / 2);
    userProgress.xp += earnedXP;

    userProgress.history.unshift({
        category: category.value,
        difficulty: difficulty.value,
        score,
        date: new Date().toLocaleString()
    });

    userProgress.history = userProgress.history.slice(0, 30);

    saveProgress();
    updateStats();

    $("dashboard").innerHTML =
        `🎉 Session completed!<br>⭐ You earned ${earnedXP} XP!`;
}

// ========================================
// COMPLETE INTERVIEW
// ========================================

function completeInterview() {
    interviewActive = false;
    evaluating = false;
    stopTimer();

    if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
    }

    if (!scores.length) {
        question.textContent = "Interview ended.";
        feedback.textContent =
            "No answers were evaluated in this session.";
        return;
    }

    const average = key => Math.round(
        scores.reduce((sum, item) => sum + item[key], 0) /
        scores.length
    );

    const finalResult = {
        relevance: average("relevance"),
        clarity: average("clarity"),
        completeness: average("completeness"),
        communication: average("communication"),
        overall: average("overall")
    };

    updateScorePanel(finalResult);

    saveCompletedSession(finalResult.overall);

    $("resultTitle").textContent = "Interview Completed!";
    $("resultMessage").textContent =
        "Great work! Keep improving your skills.";

    question.textContent = "🎉 Interview Completed!";
    answer.value = "";

    updateProgress();

    submitBtn.disabled = true;
    nextBtn.disabled = true;
}

// ========================================
// END INTERVIEW
// ========================================

function endInterview() {
    if (!interviewActive) return;

    interviewActive = false;
    evaluating = false;

    stopTimer();

    if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
    }

    question.textContent = "Interview Ended";
    feedback.textContent =
        "Your session has ended. Press Try Again to restart.";

    submitBtn.disabled = true;
    nextBtn.disabled = true;
}

// ========================================
// WORD COUNTER
// ========================================

answer.addEventListener("input", () => {
    $("wordCount").textContent =
        answer.value.length + " / 500";
});

// ========================================
// SPEECH RECOGNITION
// ========================================

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
        listening = true;
        $("voiceStatus").textContent = "🎙️ Listening...";
        micBtn.textContent = "Listening...";
    };

    recognition.onresult = event => {
        let transcript = "";

        for (let i = 0; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
                transcript += event.results[i][0].transcript + " ";
            }
        }

        if (transcript.trim()) {
            answer.value =
                (answer.value + " " + transcript).trim().slice(0, 500);

            $("wordCount").textContent =
                answer.value.length + " / 500";
        }
    };

    recognition.onerror = () => {
        $("voiceStatus").textContent =
            "Voice recognition error. Try again.";
    };

    recognition.onend = () => {
        listening = false;
        micBtn.textContent = "🎙️ Speak";

        if ($("voiceStatus").textContent === "🎙️ Listening...") {
            $("voiceStatus").textContent = "Voice input finished.";
        }
    };

} else {
    micBtn.disabled = true;
    $("voiceStatus").textContent =
        "Speech recognition is not supported in this browser.";
}

function toggleMicrophone() {
    if (!recognition) return;

    try {
        if (listening) {
            recognition.stop();
        } else {
            recognition.start();
        }
    } catch (error) {
        $("voiceStatus").textContent =
            "Please wait a moment and try again.";
    }
}

// ========================================
// BUTTON EVENTS
// ========================================

startBtn.addEventListener("click", startInterview);
heroStartBtn.addEventListener("click", startInterview);
endBtn.addEventListener("click", endInterview);
submitBtn.addEventListener("click", evaluateAnswer);
nextBtn.addEventListener("click", nextQuestion);
micBtn.addEventListener("click", toggleMicrophone);

// ========================================
// INITIALIZE
// ========================================

updateStats();
updateTimer();
updateProgress();

console.log("IntervAI 2.0 loaded successfully!");
// FEATURE CARD CLICK EVENTS

// ========================================
// FEATURE CARD CLICK EVENTS - FIXED
// ========================================

const featureCards = document.querySelectorAll(".feature-card");

featureCards.forEach((card, index) => {

    card.style.cursor = "pointer";

    card.addEventListener("click", () => {

        switch (index) {

            // 1. Multiple Categories
            case 0:
                $("category").scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
                $("category").focus();
                break;

            // 2. Real-time Evaluation
            case 1:
                document.querySelector(".result-panel")?.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
                break;

            // 3. Track Progress
            case 2:
                $("analytics")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
                break;

            // 4. Earn Achievements
            case 3:
                $("achievements")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
                break;

        }

    });

});

console.log("Feature cards connected:", featureCards.length);
// ========================================
// ACHIEVEMENTS SECTION NAVIGATION
// ========================================


function updateAchievements() {

    const container = $("badgeCollection");

    if (!container) {
        console.error("badgeCollection element not found");
        return;
    }

    const badges = [
        {
            icon: "🎯",
            name: "First Interview",
            target: 1,
            current: userProgress.completed,
            unlocked: userProgress.completed >= 1,
            description: "Complete your first interview"
        },
        {
            icon: "⭐",
            name: "Getting Started",
            target: 3,
            current: userProgress.completed,
            unlocked: userProgress.completed >= 3,
            description: "Complete 3 interviews"
        },
        {
            icon: "🏆",
            name: "Interview Pro",
            target: 5,
            current: userProgress.completed,
            unlocked: userProgress.completed >= 5,
            description: "Complete 5 interviews"
        },
        {
            icon: "⚡",
            name: "XP Collector",
            target: 200,
            current: userProgress.xp,
            unlocked: userProgress.xp >= 200,
            description: "Earn 200 XP"
        },
        {
            icon: "🔥",
            name: "Consistency",
            target: 3,
            current: userProgress.streak,
            unlocked: userProgress.streak >= 3,
            description: "Practice for 3 consecutive days"
        }
    ];

    container.innerHTML = badges.map(badge => {

        const progress = Math.min(
            100,
            Math.round((badge.current / badge.target) * 100)
        );

        return `
            <div class="achievement-card"
                 style="
                    opacity: ${badge.unlocked ? "1" : "0.65"};
                    cursor: default;
                 ">

                <div style="font-size:28px">
                    ${badge.icon}
                </div>

                <strong>${badge.name}</strong>

                <p>
                    ${badge.unlocked ? "✓ Unlocked" : "🔒 Locked"}
                </p>

                <small>${badge.description}</small>

                <div style="
                    height:6px;
                    background:#243958;
                    border-radius:10px;
                    margin-top:10px;
                    overflow:hidden;
                ">
                    <div style="
                        height:100%;
                        width:${progress}%;
                        background:#39e6a0;
                        border-radius:10px;
                    "></div>
                </div>

                <small>${badge.current} / ${badge.target}</small>

            </div>
        `;

    }).join("");
}
