
// ==========================================
// INTERVAI - INTERACTIVE JAVASCRIPT
// ==========================================

// GET HTML ELEMENTS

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

// BACKEND URL - PRESERVED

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
// ADD SMALL UI ENHANCEMENTS
// ==========================================

const extraStyles = document.createElement("style");

extraStyles.textContent = `

    #answerCounter {
        text-align: right;
        color: #9db8d5;
        font-size: 12px;
        margin-top: 7px;
    }

    #feedback {
        white-space: pre-wrap;
        line-height: 1.7;
    }

    .question-animate {
        animation: questionAppear 0.45s ease;
    }

    @keyframes questionAppear {
        from {
            opacity: 0;
            transform: translateY(12px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .evaluation-loader {
        display: inline-block;
        width: 13px;
        height: 13px;
        border: 2px solid #8abaff;
        border-top-color: transparent;
        border-radius: 50%;
        animation: loaderSpin 0.8s linear infinite;
        margin-right: 8px;
        vertical-align: middle;
    }

    @keyframes loaderSpin {
        to {
            transform: rotate(360deg);
        }
    }

    .score-fill {
        transition: width 1.2s ease;
    }

    #restartBtn {
        cursor: pointer;
        padding: 12px 24px;
        border: none;
        border-radius: 10px;
        color: white;
        background: linear-gradient(90deg, #4776e6, #00c6ff);
        font-weight: bold;
        margin-top: 18px;
    }

    #restartBtn:hover {
        transform: translateY(-2px);
    }

`;

document.head.appendChild(extraStyles);


// ==========================================
// ANSWER CHARACTER COUNTER
// ==========================================

const answerCounter = document.createElement("div");

answerCounter.id = "answerCounter";
answerCounter.innerText = "0 characters";

answer.insertAdjacentElement("afterend", answerCounter);

answer.addEventListener("input", function () {

    const count = answer.value.length;

    answerCounter.innerText =
        count + (count === 1 ? " character" : " characters");

});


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

    const percentage =
        currentQuestion >= total
            ? 100
            : (currentQuestion / total) * 100;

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
// DISPLAY QUESTION WITH ANIMATION
// ==========================================

function displayQuestion() {

    question.classList.remove("question-animate");

    // Restart animation
    void question.offsetWidth;

    question.innerText =
        selectedQuestions[currentQuestion];

    question.classList.add("question-animate");

    speakText(question.innerText);
}


// ==========================================
// START INTERVIEW
// ==========================================

startBtn.addEventListener("click", function () {

    if (nextQuestionTimer) {
        clearTimeout(nextQuestionTimer);
        nextQuestionTimer = null;
    }

    window.speechSynthesis.cancel();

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
    answer.value = "";

    answerCounter.innerText = "0 characters";

    micBtn.style.display = "inline-block";
    submitBtn.style.display = "inline-block";

    micBtn.disabled = false;

    submitBtn.disabled = false;
    submitBtn.innerText = "Submit Answer";

    updateProgress();
    displayQuestion();

    interviewArea.scrollIntoView({
        behavior: "smooth",
        block: "start"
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
        answer.focus();
        return;
    }

    evaluationInProgress = true;

    submitBtn.disabled = true;
    submitBtn.innerText = "Evaluating...";

    feedback.innerHTML =
        '<span class="evaluation-loader"></span>' +
        "AI is evaluating your answer...";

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
            throw new Error("Score information is missing.");
        }

        // VALIDATE SCORES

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

        // GET SUGGESTIONS

        const suggestions = Array.isArray(data.suggestions)
            ? data.suggestions
            : [];

        // DISPLAY FEEDBACK

        feedback.innerText =

            "✦ INTERVIEW EVALUATION\n\n" +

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
            (data.feedback || "No additional feedback.") + "\n\n" +

            "Suggestions:\n" +

            (suggestions.length > 0
                ? suggestions.map(
                    (item, index) =>
                        (index + 1) + ". " + item
                  ).join("\n")
                : "Keep practising!");

        console.log("Saved Scores:", scores);

        submitBtn.innerText = "Next Question";

        // AUTOMATIC NEXT QUESTION

        nextQuestionTimer = setTimeout(function () {

            currentQuestion++;

            updateProgress();

            if (currentQuestion < selectedQuestions.length) {

                answer.value = "";
                answerCounter.innerText = "0 characters";

                feedback.innerText = "";

                submitBtn.innerText = "Submit Answer";
                submitBtn.disabled = false;

                displayQuestion();

            } else {

                // INTERVIEW COMPLETED

                interviewActive = false;

                window.speechSynthesis.cancel();

                question.innerText =
                    "🎉 Congratulations! Interview Completed!";

                answer.style.display = "none";
                answerCounter.style.display = "none";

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

    return `

        <div class="score-item">

            <div class="score-heading">

                <span>${label}</span>

                <strong>${value}/10</strong>

            </div>

            <div class="score-track">

                <div
                    class="score-fill"
                    data-score="${value * 10}"
                    style="width: 0%"
                ></div>

            </div>

        </div>

    `;

}


// ==========================================
// PERFORMANCE DASHBOARD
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
                ↻ Restart Interview
            </button>

        </div>

    `;

    // ANIMATE SCORE BARS

    requestAnimationFrame(function () {

        const bars = dashboard.querySelectorAll(".score-fill");

        bars.forEach(function (bar) {

            bar.style.width =
                bar.dataset.score + "%";

        });

    });

    // RESTART BUTTON

    document.getElementById("restartBtn")
        .addEventListener("click", function () {

            answerCounter.style.display = "block";

            startBtn.click();

        });

    dashboard.scrollIntoView({
        behavior: "smooth",
        block: "start"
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

            micBtn.innerText = "🎙️ Speak";

        }

    });

    recognition.onresult = function (event) {

        const spokenText =
            event.results[0][0].transcript;

        answer.value +=
            (answer.value ? " " : "") + spokenText;

        answer.dispatchEvent(new Event("input"));

    };

    recognition.onend = function () {

        if (interviewActive) {
            micBtn.innerText = "🎙️ Speak";
        }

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

    if (!("speechSynthesis" in window)) {
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "en-IN";
    speech.rate = 0.9;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);

}

// ==========================================
// INTERACTIVE FEATURE CARDS
// ==========================================

const featureCards = document.querySelectorAll(".feature-card");

// Create feedback popup
const featurePopup = document.createElement("div");

featurePopup.id = "featurePopup";

featurePopup.innerHTML = `
    <div class="feature-popup-content">
        <button id="closeFeaturePopup" aria-label="Close popup">×</button>
        <h2 id="featurePopupTitle"></h2>
        <p id="featurePopupText"></p>
    </div>
`;

document.body.appendChild(featurePopup);


// Popup styling
const featureStyle = document.createElement("style");

featureStyle.textContent = `

    .feature-card {
        cursor: pointer;
        transition: transform 0.3s ease,
                    box-shadow 0.3s ease,
                    border-color 0.3s ease;
    }

    .feature-card:hover {
        transform: translateY(-9px);
        box-shadow: 0 12px 35px rgba(0, 150, 255, 0.2);
        border-color: #4daaff;
    }

    .feature-card:focus-visible {
        outline: 2px solid #4daaff;
        outline-offset: 4px;
    }

    #featurePopup {
        display: none;
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(0, 0, 0, 0.75);
        justify-content: center;
        align-items: center;
        padding: 20px;
    }

    .feature-popup-content {
        position: relative;
        background: #10243b;
        color: white;
        padding: 35px;
        border: 1px solid #347fc0;
        border-radius: 18px;
        max-width: 430px;
        width: 100%;
        text-align: center;
        animation: popupAppear 0.3s ease;
    }

    .feature-popup-content h2 {
        margin-bottom: 15px;
        color: #73baff;
    }

    .feature-popup-content p {
        line-height: 1.7;
        color: #d5e4f5;
    }

    #closeFeaturePopup {
        position: absolute;
        right: 15px;
        top: 10px;
        border: none;
        background: transparent;
        color: white;
        font-size: 28px;
        cursor: pointer;
    }

    @keyframes popupAppear {
        from {
            opacity: 0;
            transform: scale(0.9);
        }
        to {
            opacity: 1;
            transform: scale(1);
        }
    }

`;

document.head.appendChild(featureStyle);


// Show popup
function showFeaturePopup(title, message) {

    document.getElementById("featurePopupTitle").innerText = title;

    document.getElementById("featurePopupText").innerText = message;

    featurePopup.style.display = "flex";

}


// Close popup
document.getElementById("closeFeaturePopup")
    .addEventListener("click", function () {

        featurePopup.style.display = "none";

    });

featurePopup.addEventListener("click", function (event) {

    if (event.target === featurePopup) {
        featurePopup.style.display = "none";
    }

});


// Feature card actions
const featureActions = [

    function () {
        document.getElementById("practice")
            .scrollIntoView({ behavior: "smooth" });
    },

    function () {
        showFeaturePopup(
            "📊 Instant AI Feedback",
            "IntervAI evaluates your answers based on relevance, clarity, completeness and communication. You receive scores and suggestions to improve your interview performance."
        );
    },

    function () {
        document.getElementById("category").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        document.getElementById("category").focus();
    },

    function () {
        document.getElementById("practice")
            .scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        setTimeout(function () {

            document.getElementById("micBtn").focus();

            showFeaturePopup(
                "🎤 Voice Practice",
                "Select your interview category, start a practice session and click the Speak button to answer using your microphone. Allow microphone permission when your browser asks."
            );

        }, 600);
    }

];

featureCards.forEach(function (card, index) {

    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");

    card.addEventListener("click", featureActions[index]);

    card.addEventListener("keydown", function (event) {

        if (event.key === "Enter" || event.key === " ") {

            event.preventDefault();
            featureActions[index]();

        }

    });

});
