import { chatSession } from "@/scripts";
import { cleanAiResponse } from "./cleanAiResponse";

interface AIResponse {
  ratings: number;
  feedback: string;
}

export const generateResult = async (
  question: string,
  correctAnswer: string,
  userAnswer: string
) => {
  const prompt = `
    Question: "${question}"
    Correct Answer: "${correctAnswer}"
    User Answer: "${userAnswer}"

    Please:
    1. Compare the user's answer to the correct one.
    2. Rate the user's answer out of 0 - 100%.
    3. Provide improvement feedback.
    Format response as:
    {
      "ratings": percentage (0-100),
      "feedback": string
    }
  `;

  const maxRetries = 2;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const aiResult = await chatSession.sendMessage(prompt);
      const parsedResult = cleanAiResponse(
        aiResult.response.text()
      ) as Partial<AIResponse>;

      if (
        typeof parsedResult.ratings !== "number" ||
        typeof parsedResult.feedback !== "string"
      ) {
        throw new Error("Gemini returned an invalid feedback response.");
      }

      return parsedResult as AIResponse;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const status = message.match(/\[(\d{3})\s*\]/)?.[1];
      const isTemporaryFailure =
        status === "429" ||
        status === "500" ||
        status === "502" ||
        status === "503" ||
        status === "504";

      if (!isTemporaryFailure || attempt === maxRetries) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    }
  }

  throw new Error("Unable to generate feedback after retrying.");
};
