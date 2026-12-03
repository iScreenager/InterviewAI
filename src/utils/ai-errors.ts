const getStatus = (error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  return message.match(/\[(\d{3})\s*\]/)?.[1];
};

export const isRetryableAiError = (error: unknown) =>
  ["429", "500", "502", "503", "504"].includes(getStatus(error) ?? "");

export const getAiErrorMessage = (error: unknown) => {
  const status = getStatus(error);
  const message = error instanceof Error ? error.message.toLowerCase() : "";

  if (status === "503" || status === "504") {
    return "The AI service is temporarily busy. Please wait a moment and try again.";
  }
  if (status === "429") {
    return "Too many requests right now. Please wait a moment and try again.";
  }
  if (status === "401" || status === "403") {
    return "The AI service is not configured correctly. Please contact support.";
  }
  if (status === "400") {
    return "The AI service couldn't process this request. Please review your answer and try again.";
  }
  if (message.includes("failed to fetch") || message.includes("network")) {
    return "Couldn't connect to the AI service. Check your internet connection and try again.";
  }
  if (message.includes("safety") || message.includes("blocked")) {
    return "The AI service couldn't generate a response for this input. Please revise it and try again.";
  }

  return "We couldn't complete this request right now. Please try again.";
};
