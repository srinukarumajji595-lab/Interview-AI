function evaluateAnswer(question, answer, category) {

    const text = answer.toLowerCase().trim();

    const keywords = {

        "Java Interview": [
            "class", "object", "inheritance",
            "polymorphism", "method", "jvm",
            "platform", "oop", "constructor"
        ],

        "C Programming Interview": [
            "pointer", "array", "function",
            "memory", "loop", "variable",
            "structure", "datatype", "address"
        ],

        "Technical Interview": [
            "algorithm", "data", "process",
            "system", "problem", "solution",
            "structure", "complexity", "program"
        ],

        "HR Interview": [
            "team", "communication", "experience",
            "strength", "learning", "goal",
            "responsibility", "leadership", "improve"
        ]

    };

    const relevantWords = keywords[category] || [];

    const matched = relevantWords.filter(word =>
        text.includes(word)
    );

    const wordCount = text.split(/\s+/).filter(Boolean).length;

    // RELEVANCE

    let relevance = Math.min(
        10,
        Math.round((matched.length / 3) * 10)
    );

    // CLARITY

    let clarity = 0;

    if (wordCount >= 5) clarity += 3;
    if (wordCount >= 15) clarity += 3;

    if (
        text.includes("because") ||
        text.includes("means")
    ) clarity += 2;

    if (
        text.includes("for example") ||
        text.includes("such as")
    ) clarity += 2;

    clarity = Math.min(10, clarity);

    // COMPLETENESS

    let completeness = 0;

    if (wordCount >= 10) completeness += 3;
    if (wordCount >= 20) completeness += 3;
    if (matched.length >= 2) completeness += 2;
    if (matched.length >= 4) completeness += 2;

    completeness = Math.min(10, completeness);

    // COMMUNICATION

    let communication = 0;

    if (wordCount >= 5) communication += 3;
    if (wordCount >= 12) communication += 3;
    if (/[.!?]/.test(answer)) communication += 2;

    if (
        text.includes("and") ||
        text.includes("also")
    ) communication += 2;

    communication = Math.min(10, communication);

    // SHORT ANSWER LIMIT

    if (wordCount < 5) {

        relevance = Math.min(relevance, 2);
        clarity = Math.min(clarity, 2);
        completeness = Math.min(completeness, 2);
        communication = Math.min(communication, 2);

    }

    // OVERALL SCORE

    const overall = Number((
        (relevance + clarity + completeness + communication) / 4
    ).toFixed(1));

    // FEEDBACK

    let feedback;

    if (overall >= 8) {

        feedback = "Excellent answer! You demonstrated good understanding.";

    } else if (overall >= 6) {

        feedback = "Good attempt! Improve your explanations with more details.";

    } else if (overall >= 4) {

        feedback = "Nice effort! Include more relevant concepts and examples.";

    } else {

        feedback = "Keep practising. Try giving a clearer and more complete answer.";

    }

    // SUGGESTIONS

    const suggestions = [];

    if (relevance < 6) {
        suggestions.push("Include more concepts related to the question.");
    }

    if (clarity < 6) {
        suggestions.push("Explain the meaning of the concepts clearly.");
    }

    if (completeness < 6) {
        suggestions.push("Add more important points to your answer.");
    }

    if (communication < 6) {
        suggestions.push("Use complete sentences and organize your explanation.");
    }

    if (suggestions.length === 0) {
        suggestions.push("Keep practising with practical examples.");
    }

    // RETURN STRUCTURED DATA

    return {

        category: category,
        question: question,

        scores: {

            relevance: relevance,
            clarity: clarity,
            completeness: completeness,
            communication: communication,
            overall: overall

        },

        matchedKeywords: matched,
        wordCount: wordCount,
        feedback: feedback,
        suggestions: suggestions

    };
}

module.exports = evaluateAnswer;