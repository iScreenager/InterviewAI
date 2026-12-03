import { chatSession } from "@/scripts";
import { AllselectedItemsState } from "@/types";
import { cleanAiResponse } from "./cleanAiResponse";
import { isRetryableGeminiError } from "./gemini-errors";

export const generateAiResponse = async ({
  techStacks,
  role,
  experience,
}: AllselectedItemsState) => {
  const prompt = `As an experienced prompt engineer, generate a JSON array containing 5 technical interview questions along with detailed answers based on the following job information.

Each object in the array must follow this format:
[
  {
    "question": "<Question text>",
    "answer": "<Answer text>"
  },
  ...
]

Job Information:
- Job Position: ${role}
- Job Description: Interview for a ${role} role with ${experience} of experience
- Years of Experience Required: ${experience}
- Tech Stacks: ${techStacks.join(", ")}

The questions should assess:
- Skills in ${techStacks.join(", ")} development
- Best practices, architecture, debugging, and real-world scenarios
- Problem-solving ability and handling of complex requirements

Return only the JSON array. Do not include any explanations, markdown, or extra formatting.
`;

  const maxRetries = 2;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const aiResult = await chatSession.sendMessage(prompt);
      const cleanedResponse = cleanAiResponse(await aiResult.response.text());
      if (!Array.isArray(cleanedResponse) || cleanedResponse.length === 0) {
        throw new Error("Gemini returned an empty question list.");
      }
      return cleanedResponse;
    } catch (error) {
      if (!isRetryableGeminiError(error) || attempt === maxRetries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    }
  }

  throw new Error("Unable to generate interview questions after retrying.");
};
