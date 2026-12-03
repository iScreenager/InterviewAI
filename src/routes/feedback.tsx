import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { doc, getDoc } from "firebase/firestore";

import "react-circular-progressbar/dist/styles.css";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";


import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { db } from "@/config/firebase.config";
import { Interview } from "@/types";
import {
  AlertTriangle,
  Award,
  CheckCircle,
  ThumbsUp,
  Home,
  ChevronDown,
  Sparkles,
  Target,
} from "lucide-react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoaderPage } from "./loader-page";
import { AuthContext } from "@/context/auth-context";
import { MarkdownContent } from "@/components/markdown-content";

const Feedback = () => {
  const { interviewId } = useParams<{ interviewId: string }>();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [percentage, setPercentage] = useState(0);

  if (!interviewId) {
    navigate("/generate");
  }

  useEffect(() => {
    if (interviewId) {
      const fetchInterview = async () => {
        setIsLoading(true);
        if (!user?.uid || !interviewId) {
          navigate("/generate", { replace: true });
          return;
        }
        try {
          const interviewDoc = await getDoc(
            doc(db, "users", user.uid, "interviews", interviewId)
          );
          if (interviewDoc.exists()) {
            setInterview({ ...interviewDoc.data() } as Interview);
          } else {
            navigate("/generate", { replace: true });
          }
        } catch (error) {
          console.log(error);
          toast("Error", {
            description: "Something went wrong. Please try again later..",
          });
        } finally {
          setIsLoading(false);
        }
      };

      fetchInterview();
    }
  }, [interviewId, navigate, user?.uid]);

  useEffect(() => {
    if (!interview?.overallFeedback) {
      setPercentage(0);
      return;
    }

    const score = interview.overallFeedback.overallScore ?? 0;
    const target = Math.min(score, 100);
    let start = 0;
    const duration = 800;
    const stepTime = 10;
    const increment = target / (duration / stepTime);

    const interval = setInterval(() => {
      start += increment;
      if (start >= target) {
        setPercentage(target);
        clearInterval(interval);
      } else {
        setPercentage(start);
      }
    }, stepTime);

    return () => clearInterval(interval);
  }, [interview]);

  if (isLoading) return <LoaderPage className="w-full h-[70vh]" />;

  return (
    <div className="flex flex-col w-full gap-8 py-6 px-4 sm:px-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div className="text-center sm:text-left mb-4 sm:mb-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Interview Results
          </h1>
          <p className="text-gray-600">
            Detailed feedback and analysis of your performance
          </p>
        </div>

        <div className="flex justify-center sm:justify-end">
          <Button
            onClick={() => navigate("/dashboard")}
            variant="outline"
            className="px-4 py-2 border border-gray-300 hover:border-blue-500 hover:bg-blue-50 text-gray-700 hover:text-blue-700 font-medium transition-colors"
          >
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        </div>
      </div>

      {interview?.overallFeedback && (
        <div className="space-y-4">
          <Card className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="w-32 shrink-0 rounded-full bg-blue-50 p-2 ring-1 ring-blue-100">
                <CircularProgressbar
                  value={percentage}
                  text={`${interview.overallFeedback.overallScore}%`}
                  styles={buildStyles({
                    pathColor: percentage >= 80 ? "#059669" : percentage >= 60 ? "#D97706" : "#E11D48",
                    textColor: "#111827",
                    trailColor: "#DBEAFE",
                    textSize: "18px",
                    pathTransitionDuration: 0.5,
                  })}
                />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <div className="mb-2 flex items-center justify-center gap-2 text-sm font-medium text-blue-700 sm:justify-start">
                  <Sparkles className="h-4 w-4" />
                  Overall performance
                </div>
                <div className="mb-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                  <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
                    {percentage >= 80 ? "Strong performance" : percentage >= 60 ? "Good foundation" : "Room to grow"}
                  </h2>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${percentage >= 80 ? "bg-emerald-50 text-emerald-700" : percentage >= 60 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"}`}>
                    {percentage >= 80 ? "Excellent" : percentage >= 60 ? "Good" : "Keep practicing"}
                  </span>
                </div>
                <p className="max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">
                  {interview.overallFeedback.summary}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 text-xs text-gray-500 sm:justify-start">
                  <span>{interview.position}</span>
                  <span aria-hidden="true">·</span>
                  <span>{interview.techStack}</span>
                </div>
              </div>
            </div>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="rounded-xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
              <CardTitle className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
                <span className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                  <ThumbsUp className="h-4 w-4" />
                </span>
                What went well
              </CardTitle>
              <CardDescription className="space-y-3 text-sm text-gray-700">
                {interview.overallFeedback.strengths?.length ? (
                  interview.overallFeedback.strengths.map((strength, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{strength}</span>
                    </div>
                  ))
                ) : (
                  <p>No strengths provided.</p>
                )}
              </CardDescription>
            </Card>

            <Card className="rounded-xl border border-amber-100 bg-white p-5 shadow-sm sm:p-6">
              <CardTitle className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
                <span className="rounded-lg bg-amber-50 p-2 text-amber-700">
                  <Target className="h-4 w-4" />
                </span>
                Focus for next time
              </CardTitle>
              <CardDescription className="space-y-3 text-sm text-gray-700">
                {interview.overallFeedback.improvements?.length ? (
                  interview.overallFeedback.improvements.map((improve, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <span>{improve}</span>
                    </div>
                  ))
                ) : (
                  <p>No improvement areas provided.</p>
                )}
              </CardDescription>
            </Card>
          </div>
        </div>
      )}


      <section>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <h2 className="text-xl font-bold text-gray-900">
                Question breakdown
              </h2>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                {interview?.questions.length ?? 0} questions
              </span>
            </div>
            <p className="text-sm text-gray-600">
              See what worked in each answer and where to focus next.
            </p>
          </div>
        </div>

        {interview && (
          <Accordion type="multiple" className="space-y-4">
            {interview.questions.map((feed, index) => (
              <AccordionItem
                key={index}
                value={feed.question}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <AccordionTrigger
                  className="px-5 py-4 text-left hover:bg-blue-50/40"
                >
                  <div className="flex flex-1 min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 whitespace-nowrap">
                      Question {index + 1}
                    </span>
                    <span className="text-sm font-medium text-gray-900 line-clamp-2">
                      {feed.question}
                    </span>
                  </div>

                  <span className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${feed.rating >= 80 ? "bg-emerald-50 text-emerald-700" : feed.rating >= 60 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"}`}>
                    <Award className="w-3.5 h-3.5" />
                    {feed.rating}%
                  </span>
                </AccordionTrigger>

                <AccordionContent className="border-t px-5 py-5">
                  <div className="space-y-5">
                    <div className="rounded-lg bg-gray-50 p-4">
                      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Your answer
                      </h3>
                      <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                        {feed.userAnswer || "No answer provided"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 p-4">
                      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-950">
                        <Sparkles className="h-4 w-4 text-indigo-600" />
                        Feedback
                      </h3>
                      <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                        {feed.feedback || "No feedback available."}
                      </p>
                    </div>

                    <details className="group overflow-hidden rounded-lg border border-blue-100 bg-white open:border-blue-200">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-blue-50/50 px-4 py-3 text-sm font-medium text-blue-900 transition-colors hover:bg-blue-50 [&::-webkit-details-marker]:hidden">
                        <span>Suggested answer</span>
                        <ChevronDown className="h-4 w-4 text-gray-500 transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="border-t border-gray-100 px-4 py-4 sm:px-5">
                        <MarkdownContent content={feed.answer} />
                      </div>
                    </details>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </section>
    </div>
  );
};

export default Feedback;
