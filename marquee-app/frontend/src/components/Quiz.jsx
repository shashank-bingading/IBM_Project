import { useEffect, useState } from "react";
import { RefreshCcw, Check, X } from "lucide-react";
import api from "../api";

/**
 * Quiz
 * -----------------------------------------------------------------------
 * Fetches a 3-question trivia quiz generated from the user's onboarding
 * genres and lets them answer, revealing correctness per question.
 *
 * Props:
 *   - selectedGenres: string[]
 * -----------------------------------------------------------------------
 */
export default function Quiz({ selectedGenres }) {
  const [questions, setQuestions] = useState(null);
  const [answers, setAnswers] = useState({}); // { questionIndex: choiceIndex }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadQuiz = async () => {
    setLoading(true);
    setError("");
    setAnswers({});

    try {
      const { data } = await api.get("/api/media/quiz", {
        params: { selectedGenres: (selectedGenres || []).join(",") },
      });
      setQuestions(data.questions || []);
    } catch (err) {
      setError(err.response?.data?.error || "failed to generate quiz");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectAnswer = (qIndex, choiceIndex) => {
    if (answers[qIndex] !== undefined) return; // already answered, lock it in
    setAnswers((prev) => ({ ...prev, [qIndex]: choiceIndex }));
  };

  if (loading) {
    return <p className="text-sm text-cream-muted">Cooking up your quiz...</p>;
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm font-semibold text-accent-cool">{error}</p>
        <button
          onClick={loadQuiz}
          className="flex items-center gap-2 rounded-lg border border-obsidian-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-cream-muted hover:text-cream"
        >
          <RefreshCcw className="h-3.5 w-3.5" /> Try again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {questions?.map((q, qIndex) => {
        const chosen = answers[qIndex];
        const answered = chosen !== undefined;

        return (
          <div
            key={qIndex}
            className="rounded-lg border border-obsidian-border bg-obsidian-card p-4"
          >
            <p className="mb-3 text-sm font-bold text-cream-light">
              {qIndex + 1}. {q.question}
            </p>

            <div className="flex flex-col gap-2">
              {q.choices.map((choice, cIndex) => {
                const isCorrect = cIndex === q.correctIndex;
                const isChosen = cIndex === chosen;

                let stateClasses = "border-obsidian-border text-cream-muted hover:text-cream";
                if (answered && isCorrect) {
                  stateClasses = "border-accent-cool bg-accent-cool-muted text-cream-light";
                } else if (answered && isChosen && !isCorrect) {
                  stateClasses = "border-accent-cool/50 text-accent-cool";
                }

                return (
                  <button
                    key={cIndex}
                    onClick={() => selectAnswer(qIndex, cIndex)}
                    disabled={answered}
                    className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs font-semibold transition-colors ${stateClasses}`}
                  >
                    {choice}
                    {answered && isCorrect && <Check className="h-3.5 w-3.5 shrink-0" />}
                    {answered && isChosen && !isCorrect && (
                      <X className="h-3.5 w-3.5 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <button
        onClick={loadQuiz}
        className="flex w-fit items-center gap-2 rounded-lg border border-obsidian-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-cream-muted hover:text-cream"
      >
        <RefreshCcw className="h-3.5 w-3.5" /> New quiz
      </button>
    </div>
  );
}
