import { useState } from "react";
import axios from "axios";

function StudentEve({ answers }) {
    const [evaluation, setEvaluation] = useState("");
    const [loading, setLoading] = useState(false);
    const [ev, setEv] = useState(false);

    const handleEvaluate = async () => {
        setLoading(true);

        try {
            const prompt = `
Evaluate the following candidate interview responses.

Give feedback in an Indian interviewer style.

Focus on:
- Technical skills
- Communication
- Problem-solving
- Confidence

Also provide:
1. Summary
2. Strengths
3. Weaknesses
4. Final Recommendation (Hire / Consider / Reject)

Interview Data:
${answers.map((item, i) => `
Q${i + 1}: ${item.question}
A${i + 1}: ${item.answer}
`).join("\n")}
`;

            const response = await axios.post(
                "https://api.groq.com/openai/v1/chat/completions",
                {
                    model: "llama-3.3-70b-versatile",
                    messages: [
                        { role: "system", content: "You are an experienced Indian interviewer." },
                        { role: "user", content: prompt }
                    ],
                    temperature: 0.7,
                    max_tokens: 800,
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`
                    }
                }
            );

            const text = response.data.choices[0].message.content;
            setEvaluation(text);
            setEv(true);

        } catch (error) {
            console.error(error);
            setEvaluation("Error generating evaluation.");
        }

        setLoading(false);
    };

    return (
        <div style={styles.container}>
            {!ev && (
                <div>
                    <h2 style={styles.title}>Interview Completed</h2>
                    <p style={styles.subtitle}>Review your responses below</p>

                    <div style={styles.card}>
                        {answers.map((item, index) => (
                            <div key={index} style={styles.qaBox}>
                                <p style={styles.question}>
                                    Q{index + 1}. {item.question}
                                </p>
                                <p style={styles.answer}>{item.answer}</p>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={handleEvaluate}
                        disabled={loading}
                        style={{
                            ...styles.button,
                            backgroundColor: loading ? "#9ca3af" : "#2563eb"
                        }}
                    >
                        {loading ? "Evaluating..." : "Evaluate Me"}
                    </button>
                </div>
            )}

            {evaluation && ev && (
                <div style={styles.resultCard}>
                    <h3 style={styles.resultTitle}>Evaluation Result</h3>
                    <pre style={styles.resultText}>{evaluation}</pre>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: {
        maxWidth: "900px",
        margin: "40px auto",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
        backgroundColor: "#f9fafb"
    },
    title: {
        textAlign: "center",
        fontSize: "28px",
        fontWeight: "bold",
        marginBottom: "5px",
        color: "#111827"
    },
    subtitle: {
        textAlign: "center",
        color: "#6b7280",
        marginBottom: "20px"
    },
    card: {
        backgroundColor: "#ffffff",
        padding: "20px",
        borderRadius: "10px",
        boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
        marginBottom: "20px"
    },
    qaBox: {
        marginBottom: "15px",
        padding: "10px",
        borderBottom: "1px solid #e5e7eb"
    },
    question: {
        fontWeight: "600",
        color: "#1f2937"
    },
    answer: {
        marginTop: "5px",
        color: "#374151"
    },
    button: {
        display: "block",
        margin: "20px auto",
        padding: "12px 20px",
        fontSize: "16px",
        color: "#fff",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        transition: "0.3s"
    },
    resultCard: {
        backgroundColor: "#ffffff",
        padding: "20px",
        borderRadius: "10px",
        boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
        marginTop: "20px"
    },
    resultTitle: {
        marginBottom: "10px",
        color: "#111827"
    },
    resultText: {
        whiteSpace: "pre-wrap",
        color: "#374151",
        lineHeight: "1.6"
    }
};

export default StudentEve;