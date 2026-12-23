
// ==========================================
// GET HTML ELEMENTS
// ==========================================

const startBtn = document.getElementById("startBtn");
const category = document.getElementById("category");
const difficulty = document.getElementById("difficulty");

const interviewArea = document.getElementById("interviewArea");
const question = document.getElementById("question");
const answer = document.getElementById("answer");

const submitBtn = document.getElementById("submitBtn");
const feedback = document.getElementById("feedback");
const micBtn = document.getElementById("micBtn");

const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const dashboard = document.getElementById("dashboard");


// ==========================================
// BACKEND URL
// ==========================================

const API_URL =
    "https://interview-ai-backend-20oq.onrender.com/evaluate";


// ==========================================
// INTERVIEW QUESTIONS
// ==========================================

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


// ==========================================
// VARIABLES
// ==========================================

let currentQuestion = 0;
let selectedQuestions = [];
let scores = [];

let interviewActive = false;
let evaluationInProgress = false;
let nextQuestionTimer = null;


// ==========================================
// VALIDATE SCORE
// ==========================================

function getValidScore(value) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return null;
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return null;
    }

    return Math.max(0, Math.min(10, number));
}


// ==========================================
// UPDATE PROGRESS
// ==========================================

function updateProgress() {

    const total = selectedQuestions.length;

    if (total === 0) return;

    const percentage = (currentQuestion / total) * 100;

    progressBar.style.width = percentage + "%";

    if (currentQuestion < total) {

        progressText.innerText =
            "Question " + (currentQuestion + 1) +
            " of " + total;

    } else {

        progressText.innerText = "Interview Completed!";
    }
}


// ==========================================
// START INTERVIEW
// ==========================================

startBtn.addEventListener("click", function () {

    if (nextQuestionTimer) {
        clearTimeout(nextQuestionTimer);
        nextQuestionTimer = null;
    }

    currentQuestion = 0;
    scores = [];

    selectedQuestions = questions[category.value] || [];

    if (selectedQuestions.length === 0) {
        alert("Please select a valid category.");
        return;
    }

    interviewActive = true;
    evaluationInProgress = false;

    interviewArea.style.display = "block";

    dashboard.innerHTML = "";
    feedback.innerText = "";

    answer.style.display = "block";
    micBtn.style.display = "inline-block";
    submitBtn.style.display = "inline-block";

    answer.value = "";

    submitBtn.disabled = false;
    submitBtn.innerText = "Submit Answer";

    question.innerText = selectedQuestions[currentQuestion];

    updateProgress();

    speakText(question.innerText);

    interviewArea.scrollIntoView({
        behavior: "smooth"
    });
});


// ==========================================
// SUBMIT ANSWER
// ==========================================

submitBtn.addEventListener("click", async function () {

    if (!interviewActive || evaluationInProgress) {
        return;
    }

    const userAnswer = answer.value.trim();

    if (userAnswer === "") {
        alert("Please enter your answer!");
        return;
    }

    evaluationInProgress = true;

    submitBtn.disabled = true;
    submitBtn.innerText = "Evaluating...";

    feedback.innerText = "Evaluating your answer...";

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

        // CHECK RESPONSE

        if (!data.scores) {
            throw new Error("Score information is missing.");
        }

        const rawScores = data.scores;

        const evaluatedScores = {

            relevance: getValidScore(rawScores.relevance),
            clarity: getValidScore(rawScores.clarity),
            completeness: getValidScore(rawScores.completeness),
            communication: getValidScore(rawScores.communication),
            overall: getValidScore(rawScores.overall)

        };

        const missingScores = Object.keys(evaluatedScores)
            .filter(key => evaluatedScores[key] === null);

        if (missingScores.length > 0) {
            throw new Error(
                "Missing scores: " + missingScores.join(", ")
            );
        }

        // SAVE SCORES

        scores.push(evaluatedScores);

        // DISPLAY FEEDBACK

        const suggestions = Array.isArray(data.suggestions)
            ? data.suggestions
            : [];

        feedback.innerText =

            "INTERVIEW EVALUATION\n\n" +

            "Relevance: " +
            evaluatedScores.relevance + "/10\n" +

            "Concept Clarity: " +
            evaluatedScores.clarity + "/10\n" +

            "Completeness: " +
            evaluatedScores.completeness + "/10\n" +

            "Communication: " +
            evaluatedScores.communication + "/10\n\n" +

            "Overall Score: " +
            evaluatedScores.overall + "/10\n\n" +

            "Feedback:\n" +
            data.feedback + "\n\n" +

            "Suggestions:\n" +

            (suggestions.length > 0
                ? suggestions.map(
                    (item, index) =>
                        (index + 1) + ". " + item
                  ).join("\n")
                : "Keep practising.");

        console.log("Saved Scores:", scores);

        submitBtn.innerText = "Next Question";

        // AUTOMATIC NEXT QUESTION

        nextQuestionTimer = setTimeout(function () {

            currentQuestion++;

            updateProgress();

            if (currentQuestion < selectedQuestions.length) {

                question.innerText =
                    selectedQuestions[currentQuestion];

                answer.value = "";
                feedback.innerText = "";

                submitBtn.innerText = "Submit Answer";
                submitBtn.disabled = false;

                speakText(question.innerText);

            } else {

                interviewActive = false;

                question.innerText =
                    "🎉 Congratulations! Interview Completed!";

                answer.style.display = "none";
                micBtn.style.display = "none";
                submitBtn.style.display = "none";

                showPerformanceSummary();
            }

            evaluationInProgress = false;
            nextQuestionTimer = null;

        }, 4000);

    } catch (error) {

        console.error("Evaluation Error:", error);

        feedback.innerText =
            "Unable to evaluate answer:\n" + error.message;

        submitBtn.disabled = false;
        submitBtn.innerText = "Submit Answer";

        evaluationInProgress = false;
    }
});


// ==========================================
// CALCULATE AVERAGE
// ==========================================

function calculateAverage(key) {

    if (scores.length === 0) {
        return 0;
    }

    const total = scores.reduce(
        (sum, item) => sum + item[key],
        0
    );

    return Number((total / scores.length).toFixed(1));
}


// ==========================================
// CREATE SCORE BAR
// ==========================================

function createScoreBar(label, value) {

    const percentage = value * 10;

    return `
        <div class="score-item">

            <div class="score-heading">
                <span>${label}</span>
                <strong>${value}/10</strong>
            </div>

            <div class="score-track">

                <div
                    class="score-fill"
                    style="width: ${percentage}%"
                ></div>

            </div>

        </div>
    `;
}


// ==========================================
// FINAL PERFORMANCE DASHBOARD
// ==========================================

function showPerformanceSummary() {

    const total = selectedQuestions.length;
    const attempted = scores.length;

    const relevance = calculateAverage("relevance");
    const clarity = calculateAverage("clarity");
    const completeness = calculateAverage("completeness");
    const communication = calculateAverage("communication");
    const overall = calculateAverage("overall");

    // PERFORMANCE LEVEL

    let performanceLevel;

    if (overall >= 8) {

        performanceLevel = "Excellent 🌟";

    } else if (overall >= 6) {

        performanceLevel = "Very Good 👍";

    } else if (overall >= 4) {

        performanceLevel = "Good Effort 💪";

    } else {

        performanceLevel = "Needs Improvement 📚";
    }

    // FIND WEAKEST AREA

    const areas = {

        "Relevance": relevance,
        "Concept Clarity": clarity,
        "Completeness": completeness,
        "Communication": communication

    };

    const weakestArea = Object.keys(areas).reduce(
        (a, b) => areas[a] <= areas[b] ? a : b
    );

    // DISPLAY DASHBOARD

    dashboard.innerHTML = `

        <div class="dashboard">

            <h2>🎯 Performance Dashboard</h2>

            <div class="overall-card">

                <h3>Overall Performance</h3>

                <div class="overall-score">
                    ${overall}/10
                </div>

                <p>${performanceLevel}</p>

            </div>

            <h3>Score Breakdown</h3>

            ${createScoreBar("Relevance", relevance)}

            ${createScoreBar("Concept Clarity", clarity)}

            ${createScoreBar("Completeness", completeness)}

            ${createScoreBar("Communication", communication)}

            <div class="performance-text">

                <p>Total Questions: ${total}</p>

                <p>Questions Attempted: ${attempted}</p>

                <p>Performance Level: ${performanceLevel}</p>

                <p>Improvement Focus: ${weakestArea}</p>

            </div>

            <div class="dashboard-message">

                Keep practising to improve your interview skills!

            </div>

            <button id="restartBtn">
                Restart Interview
            </button>

        </div>
    `;

    // RESTART BUTTON

    document.getElementById("restartBtn")
        .addEventListener("click", function () {

            startBtn.click();

        });

    dashboard.scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// INITIALLY HIDE INTERVIEW AREA
// ==========================================

interviewArea.style.display = "none";


// ==========================================
// VOICE RECOGNITION
// ==========================================

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

if (SpeechRecognition) {

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    micBtn.addEventListener("click", function () {

        if (!interviewActive || evaluationInProgress) {
            return;
        }

        micBtn.innerText = "🎙️ Listening...";

        try {
            recognition.start();
        } catch (error) {
            console.error("Microphone Error:", error);
        }
    });

    recognition.onresult = function (event) {

        const spokenText =
            event.results[0][0].transcript;

        answer.value +=
            (answer.value ? " " : "") + spokenText;
    };

    recognition.onend = function () {

        micBtn.innerText = "🎙️ Speak";
    };

    recognition.onerror = function (event) {

        micBtn.innerText = "🎙️ Speak";

        console.error("Microphone Error:", event.error);
    };

} else {

    micBtn.disabled = true;
    micBtn.innerText = "Voice not supported";
}


// ==========================================
// TEXT TO SPEECH
// ==========================================

function speakText(text) {

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "en-IN";
    speech.rate = 0.9;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
}
