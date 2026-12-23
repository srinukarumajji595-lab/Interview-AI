
// ==========================================
// INTERVAI 2.0 - UPDATED COMPLETE SCRIPT
// Dynamic Points Panel Fix
// Existing index.html compatible
// ==========================================


// 1. HTML ELEMENTS

const startBtn = document.getElementById("startBtn");
const category = document.getElementById("category");
const difficulty = document.getElementById("difficulty");

const interviewArea = document.getElementById("practice");
const question = document.getElementById("question");
const answer = document.getElementById("answer");

const submitBtn = document.getElementById("submitBtn");
const feedback = document.getElementById("feedback");
const micBtn = document.getElementById("micBtn");

const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const dashboard = document.getElementById("dashboard");

const timerDuration = document.getElementById("timerDuration");
const sessionTimer = document.getElementById("sessionTimer");
const followUpBtn = document.getElementById("followUpBtn");

const wordCount = document.getElementById("wordCount");
const voiceStatus = document.getElementById("voiceStatus");

const xpValue = document.getElementById("xpValue");
const streakValue = document.getElementById("streakValue");
const completedValue = document.getElementById("completedValue");

const badgeCollection = document.getElementById("badgeCollection");
const analyticsSummary = document.getElementById("analyticsSummary");
const historyList = document.getElementById("historyList");


// 2. REQUIRED ELEMENT CHECK

if (!startBtn || !question || !answer || !category) {
    console.error("Required HTML elements are missing!");
}


// 3. BACKEND URL

const API_URL =
    "https://interview-ai-backend-20oq.onrender.com/evaluate";


// 4. QUESTIONS

const questions = {

    "HR Interview": [
        "Tell me about yourself.",
        "What are your strengths?",
        "Why should we hire you?"
    ],

    "Technical Interview": [
        "What is an algorithm?",
        "Explain the difference between compiler and interpreter.",
        "What is a data structure?"
    ],

    "Java Interview": [
        "What is Java?",
        "Explain inheritance in Java.",
        "What is polymorphism?"
    ],

    "C Programming Interview": [
        "What is a pointer in C?",
        "What is an array?",
        "Explain the difference between while and do-while."
    ]

};


// 5. VARIABLES

let currentQuestion = 0;
let selectedQuestions = [];
let scores = [];

let interviewActive = false;
let evaluationInProgress = false;

let timerInterval = null;
let nextQuestionTimer = null;

let remainingTime = 90;

let followUpAdded = new Set();
let sessionSaved = false;

let recognition = null;
let isListening = false;


// 6. LOCAL STORAGE

const STORAGE_KEY = "intervAI_user_progress";

function getStoredData() {

    try {

        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        return {
            xp: Number(saved?.xp) || 0,
            completed: Number(saved?.completed) || 0,
            streak: Number(saved?.streak) || 0,
            lastPracticeDate: saved?.lastPracticeDate || "",
            history: Array.isArray(saved?.history)
                ? saved.history
                : []
        };

    } catch (error) {

        console.error("Storage error:", error);

        return {
            xp: 0,
            completed: 0,
            streak: 0,
            lastPracticeDate: "",
            history: []
        };

    }

}

let userProgress = getStoredData();


function saveProgress() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(userProgress)
        );

    } catch (error) {

        console.error("Unable to save progress:", error);

    }

}


// 7. DATE FUNCTIONS

function getTodayDate() {

    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");

}


function getYesterdayDate() {

    const date = new Date();

    date.setDate(date.getDate() - 1);

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");

}


// 8. STATISTICS

function updateStatistics() {

    if (xpValue) {
        xpValue.innerText = userProgress.xp + " XP";
    }

    if (streakValue) {
        streakValue.innerText = userProgress.streak + " Days";
    }

    if (completedValue) {
        completedValue.innerText = userProgress.completed;
    }

}


function getHistoryAverage() {

    if (!userProgress.history.length) return 0;

    const total = userProgress.history.reduce(
        (sum, item) => sum + Number(item.score || 0),
        0
    );

    return total / userProgress.history.length;

}


// 9. ACHIEVEMENTS

function updateAchievements() {

    if (!badgeCollection) return;

    const achievements = [

        ["🎯", "First Interview", "Complete your first interview.", userProgress.completed >= 1],

        ["🚀", "Getting Started", "Complete three interviews.", userProgress.completed >= 3],

        ["🏆", "Interview Pro", "Complete five interviews.", userProgress.completed >= 5],

        ["⭐", "XP Collector", "Earn 200 XP.", userProgress.xp >= 200],

        ["🌟", "High Performer", "Average score of 8 or more.", getHistoryAverage() >= 8 && userProgress.completed > 0],

        ["🔥", "Consistency", "Build a three-day streak.", userProgress.streak >= 3]

    ];

    badgeCollection.innerHTML = "";

    achievements.forEach(item => {

        const card = document.createElement("div");

        card.className = item[3]
            ? "badge-card"
            : "badge-card locked";

        const heading = document.createElement("h3");
        heading.innerText = item[0] + " " + item[1];

        const description = document.createElement("p");
        description.innerText = item[2];

        const status = document.createElement("p");
        status.innerText = item[3] ? "✓ Unlocked" : "🔒 Locked";

        card.append(heading, description, status);

        badgeCollection.appendChild(card);

    });

}


// 10. HISTORY

function updateHistoryDisplay() {

    if (analyticsSummary) {

        analyticsSummary.innerText =
            `Completed: ${userProgress.completed} | ` +
            `Average: ${getHistoryAverage().toFixed(1)}/10 | ` +
            `XP: ${userProgress.xp}`;

    }

    if (!historyList) return;

    historyList.innerHTML = "";

    if (!userProgress.history.length) {

        historyList.innerText = "No interview history yet.";

        return;

    }

    userProgress.history.slice(-5).reverse().forEach(item => {

        const div = document.createElement("div");

        div.className = "history-item";

        const title = document.createElement("h3");

        title.innerText =
            `${item.category} - ${item.score}/10`;

        const details = document.createElement("p");

        details.innerText =
            `${item.date} | ${item.difficulty} | ${item.questions} questions`;

        div.append(title, details);

        historyList.appendChild(div);

    });

}


function refreshProgressUI() {

    updateStatistics();
    updateAchievements();
    updateHistoryDisplay();

}


// 11. WORD COUNTER

function updateWordCount() {

    if (!answer || !wordCount) return;

    const text = answer.value.trim();

    const count = text ? text.split(/\s+/).length : 0;

    wordCount.innerText = count + " words";

}

if (answer) {
    answer.addEventListener("input", updateWordCount);
}


// 12. TIMER

function stopTimer() {

    if (timerInterval) {

        clearInterval(timerInterval);

        timerInterval = null;

    }

}


function updateTimer() {

    if (!sessionTimer) return;

    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;

    sessionTimer.innerText =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

}


function startTimer() {

    stopTimer();

    remainingTime = Number(timerDuration?.value) || 90;

    updateTimer();

    timerInterval = setInterval(() => {

        if (!interviewActive || evaluationInProgress) return;

        if (remainingTime > 0) {

            remainingTime--;

            updateTimer();

        } else {

            stopTimer();

            if (feedback) {

                feedback.innerText =
                    "⏰ Time is up! You can still submit your answer.";

            }

        }

    }, 1000);

}


// 13. TEXT TO SPEECH

function speakText(text) {

    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "en-IN";
    speech.rate = 0.9;

    window.speechSynthesis.speak(speech);

}


// 14. PROGRESS

function updateProgress() {

    const total = selectedQuestions.length;

    if (!total) return;

    const percentage =
        currentQuestion >= total
            ? 100
            : currentQuestion / total * 100;

    if (progressBar) {
        progressBar.style.width = percentage + "%";
    }

    if (progressText) {

        progressText.innerText =
            currentQuestion < total
                ? `Question ${currentQuestion + 1} of ${total}`
                : "Interview Completed!";

    }

}


// 15. AVERAGE SCORES

function calculateAverage(key) {

    if (!scores.length) return 0;

    const total = scores.reduce(
        (sum, item) => sum + Number(item[key] || 0),
        0
    );

    return Number(
        (total / scores.length).toFixed(1)
    );

}


// 16. UPDATED RIGHT-SIDE PERFORMANCE PANEL

function updateVisibleScorePanel() {

    if (!scores.length) return;

    const panel = document.querySelector(".result-panel");

    if (!panel) {

        console.error("Result panel not found!");
        return;

    }

    const overall = calculateAverage("overall");
    const relevance = calculateAverage("relevance");
    const clarity = calculateAverage("clarity");
    const completeness = calculateAverage("completeness");
    const communication = calculateAverage("communication");

    // OVERALL SCORE

    const overallElement =
        panel.querySelector(".score-circle strong");

    if (overallElement) {

        overallElement.textContent = overall.toFixed(1);

    }

    // INDIVIDUAL SCORE BARS

    const scoreElements = [

        { selector: ".relevance", score: relevance },
        { selector: ".clarity", score: clarity },
        { selector: ".complete", score: completeness },
        { selector: ".communication", score: communication }

    ];

    scoreElements.forEach(item => {

        const bar = panel.querySelector(item.selector);

        if (!bar) {

            console.error("Score bar not found:", item.selector);
            return;

        }

        bar.style.width = (item.score * 10) + "%";

        const row = bar.closest(".score-row");

        const scoreText = row?.querySelector("b");

        if (scoreText) {

            scoreText.textContent = item.score.toFixed(1);

        }

    });

    console.log("POINTS PANEL UPDATED SUCCESSFULLY!", {

        overall,
        relevance,
        clarity,
        completeness,
        communication

    });

}


// RESET VISIBLE SCORES

function resetVisibleScorePanel() {

    const panel = document.querySelector(".result-panel");

    if (!panel) return;

    const overallElement =
        panel.querySelector(".score-circle strong");

    if (overallElement) {

        overallElement.textContent = "0.0";

    }

    const resetElements = [

        ".relevance",
        ".clarity",
        ".complete",
        ".communication"

    ];

    resetElements.forEach(selector => {

        const bar = panel.querySelector(selector);

        if (!bar) return;

        bar.style.width = "0%";

        const scoreText = bar.closest(".score-row")?.querySelector("b");

        if (scoreText) {

            scoreText.textContent = "0.0";

        }

    });

}


// 17. DISPLAY QUESTION

function displayQuestion() {

    if (!question) return;

    if (currentQuestion >= selectedQuestions.length) {

        completeInterview();

        return;

    }

    question.innerText = selectedQuestions[currentQuestion];

    updateProgress();

    speakText(question.innerText);

    startTimer();

    if (followUpBtn) {

        followUpBtn.disabled =
            followUpAdded.has(currentQuestion);

    }

    console.log("Question displayed:", question.innerText);

}


// 18. START INTERVIEW

function startInterview() {

    console.log("Starting interview...");

    if (!category || !questions[category.value]) {

        alert("Please select a valid interview category.");

        return;

    }

    if (nextQuestionTimer) {

        clearTimeout(nextQuestionTimer);

        nextQuestionTimer = null;

    }

    stopTimer();

    if (recognition && isListening) {

        recognition.stop();

    }

    if ("speechSynthesis" in window) {

        window.speechSynthesis.cancel();

    }

    currentQuestion = 0;

    scores = [];

    followUpAdded.clear();

    sessionSaved = false;

    selectedQuestions = [...questions[category.value]];

    interviewActive = true;

    evaluationInProgress = false;

    if (dashboard) dashboard.innerHTML = "";

    if (feedback) feedback.innerText = "";

    answer.style.display = "block";
    answer.disabled = false;
    answer.value = "";

    updateWordCount();

    resetVisibleScorePanel();

    if (wordCount) {
        wordCount.style.display = "block";
    }

    if (submitBtn) {

        submitBtn.style.display = "inline-block";
        submitBtn.disabled = false;
        submitBtn.innerText = "➤ Submit Answer";

    }

    if (micBtn) {

        micBtn.style.display = "inline-block";
        micBtn.disabled = false;
        micBtn.innerText = "🎙️ Speak";

    }

    if (followUpBtn) {

        followUpBtn.style.display = "inline-block";
        followUpBtn.disabled = false;

    }

    if (voiceStatus) {

        voiceStatus.innerText = "Voice practice is ready.";

    }

    if (sessionTimer) {

        sessionTimer.style.color = "#a78bfa";

    }

    displayQuestion();

    if (interviewArea) {

        interviewArea.scrollIntoView({

            behavior: "smooth",
            block: "start"

        });

    }

}


if (startBtn) {

    startBtn.addEventListener("click", startInterview);

} else {

    console.error("Start button not found!");

}


// 19. FOLLOW-UP QUESTIONS

function getFollowUpQuestion() {

    const followUps = {

        "HR Interview": [
            "Can you give a real example?",
            "What did you learn from that experience?"
        ],

        "Technical Interview": [
            "Can you explain with an example?",
            "What are its advantages?"
        ],

        "Java Interview": [
            "Can you explain this using Java code?",
            "Where is this concept used?"
        ],

        "C Programming Interview": [
            "Can you explain with a C program?",
            "How does this work in memory?"
        ]

    };

    const list = followUps[category.value] || [
        "Can you explain with an example?"
    ];

    return list[currentQuestion % list.length];

}


if (followUpBtn) {

    followUpBtn.addEventListener("click", () => {

        if (!interviewActive || evaluationInProgress) return;

        if (followUpAdded.has(currentQuestion)) return;

        const followUp = getFollowUpQuestion();

        selectedQuestions.splice(
            currentQuestion + 1,
            0,
            followUp
        );

        followUpAdded.add(currentQuestion);

        followUpBtn.disabled = true;

        updateProgress();

    });

}


// 20. SCORE VALIDATION

function getValidScore(value) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {

        return null;

    }

    const number = Number(value);

    if (!Number.isFinite(number)) return null;

    return Math.max(0, Math.min(10, number));

}


// 21. SUBMIT ANSWER AND BACKEND EVALUATION

if (submitBtn) {

    submitBtn.addEventListener("click", async () => {

        if (!interviewActive || evaluationInProgress) return;

        const userAnswer = answer.value.trim();

        if (!userAnswer) {

            alert("Please enter your answer!");

            answer.focus();

            return;

        }

        evaluationInProgress = true;

        stopTimer();

        submitBtn.disabled = true;
        submitBtn.innerText = "Evaluating...";

        if (micBtn) micBtn.disabled = true;
        if (followUpBtn) followUpBtn.disabled = true;

        if (feedback) {

            feedback.innerText = "AI is evaluating your answer...";

        }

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

            const data = await response.json();

            console.log("Backend Response:", data);

            if (!response.ok) {

                throw new Error(
                    data.error || "Evaluation failed."
                );

            }

            if (!data.scores) {

                throw new Error("Backend did not return scores.");

            }

            const raw = data.scores;

            const result = {

                relevance: getValidScore(raw.relevance),

                clarity: getValidScore(raw.clarity),

                completeness: getValidScore(
                    raw.completeness ?? raw.concept
                ),

                communication: getValidScore(raw.communication),

                overall: getValidScore(raw.overall)

            };

            if (
                Object.values(result).some(
                    value => value === null
                )
            ) {

                console.error("Invalid score object:", raw);

                throw new Error(
                    "Backend returned missing or invalid scores. Check ai.js."
                );

            }

            // STORE SCORES

            scores.push(result);

            console.log("Stored scores:", scores);

            // UPDATE POINTS PANEL

            updateVisibleScorePanel();

            // FEEDBACK

            const suggestions = Array.isArray(data.suggestions)
                ? data.suggestions
                : [];

            if (feedback) {

                feedback.innerText =

                    "✦ INTERVIEW EVALUATION\n\n" +

                    `Relevance: ${result.relevance}/10\n` +

                    `Clarity: ${result.clarity}/10\n` +

                    `Completeness: ${result.completeness}/10\n` +

                    `Communication: ${result.communication}/10\n\n` +

                    `Overall Score: ${result.overall}/10\n\n` +

                    `Feedback:\n${data.feedback || "Keep practising!"}\n\n` +

                    "Suggestions:\n" +

                    (

                        suggestions.length

                            ? suggestions.map(
                                (s, i) => `${i + 1}. ${s}`
                            ).join("\n")

                            : "Keep practising!"

                    );

            }

            submitBtn.innerText = "Next Question";

            nextQuestionTimer = setTimeout(() => {

                currentQuestion++;

                if (currentQuestion < selectedQuestions.length) {

                    answer.value = "";
                    answer.disabled = false;

                    updateWordCount();

                    if (feedback) feedback.innerText = "";

                    submitBtn.disabled = false;
                    submitBtn.innerText = "➤ Submit Answer";

                    if (micBtn) micBtn.disabled = false;

                    evaluationInProgress = false;

                    if (followUpBtn) {

                        followUpBtn.disabled =
                            followUpAdded.has(currentQuestion);

                    }

                    displayQuestion();

                } else {

                    completeInterview();

                }

                nextQuestionTimer = null;

            }, 3000);

        } catch (error) {

            console.error("Evaluation Error:", error);

            if (feedback) {

                feedback.innerText =
                    "Unable to evaluate answer:\n" + error.message;

            }

            submitBtn.disabled = false;
            submitBtn.innerText = "➤ Submit Answer";

            if (micBtn) micBtn.disabled = false;
            if (followUpBtn) followUpBtn.disabled = false;

            evaluationInProgress = false;

            startTimer();

        }

    });

}


// 22. SAVE COMPLETED SESSION

function saveCompletedSession(overall) {

    if (sessionSaved || scores.length === 0) return 0;

    sessionSaved = true;

    const today = getTodayDate();

    if (userProgress.lastPracticeDate !== today) {

        userProgress.streak =
            userProgress.lastPracticeDate === getYesterdayDate()
                ? userProgress.streak + 1
                : 1;

        userProgress.lastPracticeDate = today;

    }

    const earnedXP = 50 + Math.round(overall * 5);

    userProgress.xp += earnedXP;

    userProgress.completed++;

    userProgress.history.push({

        category: category.value,
        difficulty: difficulty.value,
        score: overall,
        questions: scores.length,
        date: today,
        xp: earnedXP

    });

    userProgress.history =
        userProgress.history.slice(-30);

    saveProgress();

    refreshProgressUI();

    console.log("XP earned:", earnedXP);

    console.log("Updated user progress:", userProgress);

    return earnedXP;

}


// 23. COMPLETE INTERVIEW

function completeInterview() {

    if (!interviewActive) return;

    interviewActive = false;
    evaluationInProgress = false;

    stopTimer();

    if ("speechSynthesis" in window) {

        window.speechSynthesis.cancel();

    }

    if (question) {

        question.innerText =
            "🎉 Congratulations! Interview Completed!";

    }

    if (answer) answer.style.display = "none";
    if (wordCount) wordCount.style.display = "none";
    if (micBtn) micBtn.style.display = "none";
    if (submitBtn) submitBtn.style.display = "none";
    if (followUpBtn) followUpBtn.style.display = "none";

    if (sessionTimer) sessionTimer.innerText = "00:00";

    if (progressBar) progressBar.style.width = "100%";

    if (progressText) {
        progressText.innerText = "Interview Completed!";
    }

    showPerformanceSummary();

}


// 24. PERFORMANCE SUMMARY

function showPerformanceSummary() {

    if (!scores.length) {

        if (dashboard) {

            dashboard.innerText =
                "No evaluated answers found. Please try again.";

        }

        return;

    }

    const relevance = calculateAverage("relevance");
    const clarity = calculateAverage("clarity");
    const completeness = calculateAverage("completeness");
    const communication = calculateAverage("communication");
    const overall = calculateAverage("overall");

    // FINAL PANEL UPDATE

    updateVisibleScorePanel();

    const earnedXP = saveCompletedSession(overall);

    const level = overall >= 8
        ? "Excellent 🌟"
        : overall >= 6
            ? "Very Good 👍"
            : "Keep Practising 💪";

    const bars = [

        ["Relevance", relevance],
        ["Clarity", clarity],
        ["Completeness", completeness],
        ["Communication", communication]

    ];

    if (!dashboard) return;

    dashboard.innerHTML = `

        <div class="dashboard">

            <h2>🎯 Performance Dashboard</h2>

            <div class="overall-card">

                <h3>Overall Performance</h3>

                <div class="overall-score">${overall}/10</div>

                <p>${level}</p>

            </div>

            <h3>Score Breakdown</h3>

            ${bars.map(item => `

                <div class="score-item">

                    <div class="score-heading">

                        <span>${item[0]}</span>

                        <strong>${item[1]}/10</strong>

                    </div>

                    <div class="score-track">

                        <div
                            class="score-fill"
                            style="width:${item[1] * 10}%"
                        ></div>

                    </div>

                </div>

            `).join("")}

            <p>Total Questions: ${selectedQuestions.length}</p>

            <p>Questions Attempted: ${scores.length}</p>

            <p>XP Earned: +${earnedXP}</p>

        </div>

    `;

    const restartButton = document.createElement("button");

    restartButton.id = "restartBtn";
    restartButton.innerText = "↻ Restart Interview";

    dashboard.appendChild(restartButton);

    restartButton.addEventListener("click", startInterview);

    dashboard.scrollIntoView({
        behavior: "smooth"
    });

}


// 25. VOICE RECOGNITION

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (SpeechRecognition && micBtn) {

    recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;

    micBtn.addEventListener("click", () => {

        if (!interviewActive || evaluationInProgress) return;

        if (isListening) {

            recognition.stop();
            return;

        }

        try {

            recognition.start();

            isListening = true;

            micBtn.innerText = "🎙️ Listening...";

            if (voiceStatus) {
                voiceStatus.innerText = "Listening...";
            }

        } catch (error) {

            console.error("Voice error:", error);

        }

    });

    recognition.onresult = event => {

        let transcript = "";

        for (
            let i = event.resultIndex;
            i < event.results.length;
            i++
        ) {

            if (event.results[i].isFinal) {

                transcript +=
                    event.results[i][0].transcript + " ";

            }

        }

        if (transcript.trim()) {

            answer.value +=
                (answer.value ? " " : "") + transcript.trim();

            updateWordCount();

        }

    };

    recognition.onend = () => {

        isListening = false;

        micBtn.innerText = "🎙️ Speak";

        if (voiceStatus) {
            voiceStatus.innerText = "Voice input ready.";
        }

    };

    recognition.onerror = event => {

        isListening = false;

        micBtn.innerText = "🎙️ Speak";

        if (voiceStatus) {

            voiceStatus.innerText =
                "Voice error: " + event.error;

        }

    };

} else if (micBtn) {

    micBtn.disabled = true;
    micBtn.innerText = "Voice not supported";

}


// 26. INITIAL SETUP

refreshProgressUI();

updateWordCount();

if (sessionTimer) {
    sessionTimer.innerText = "00:00";
}

console.log("IntervAI 2.0 loaded successfully!");
console.log("Practice section:", interviewArea);
console.log("Question element:", question);
console.log("Start button:", startBtn);
