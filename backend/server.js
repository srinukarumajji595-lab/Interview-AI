const evaluateAnswer = require("./ai");

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

const PORT = 3000;


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());

app.use(express.json());


// ==========================================
// TEST BACKEND
// ==========================================

app.get("/", (req, res) => {

    res.send("IntervAI Backend is running!");

});


// ==========================================
// ANSWER EVALUATION API
// ==========================================

app.post("/evaluate", (req, res) => {

    try {

        const { question, answer, category } = req.body;

        // VALIDATION

        if (
            typeof question !== "string" ||
            typeof answer !== "string" ||
            !question.trim() ||
            !answer.trim()
        ) {

            return res.status(400).json({

                error: "Valid question and answer are required."

            });

        }

        if (answer.length > 10000) {

            return res.status(400).json({

                error: "Answer is too long."

            });

        }

        // CALL EVALUATION FUNCTION

        const result = evaluateAnswer(
            question,
            answer,
            category
        );

        // SEND RESPONSE

        res.json(result);

    } catch (error) {

        console.error("Evaluation Error:", error);

        res.status(500).json({

            error: "Evaluation failed."

        });

    }

});


// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {

    console.log(
        `IntervAI backend running at http://localhost:${PORT}`
    );

});