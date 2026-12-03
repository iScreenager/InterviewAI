const getStatus = (error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  return message.match(/\[(\d{3})\s*\]/)?.[1];
};

export const isRetryableGeminiError = (error: unknown) =>
  ["429", "500", "502", "503", "504"].includes(getStatus(error) ?? "");

export const getGeminiErrorMessage = (error: unknown) => {
  const status = getStatus(error);
  const message = error instanceof Error ? error.message.toLowerCase() : "";

  if (status === "503" || status === "504") {
    return "Please wait a little while, then try creating your interview again.";
  }
  if (status === "429") {
    return "Please wait a little while before trying to create your interview again.";
  }
  if (status === "401" || status === "403") {
    return "The AI service is not configured correctly. Please contact support.";
  }
  if (status === "400") {
    return "The AI service could not process this request. Please review your selections and try again.";
  }
  if (message.includes("failed to fetch") || message.includes("network")) {
    return "Could not connect to the AI service. Check your internet connection and try again.";
  }
  if (message.includes("safety") || message.includes("blocked")) {
    return "The AI service could not generate questions for these details. Try changing the role or technologies.";
  }

  return "We couldn't create your interview right now. Please try again.";
};
