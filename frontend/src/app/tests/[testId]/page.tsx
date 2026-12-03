import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/quiz/ComingSoon";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import { TESTS, getTest } from "@/data/tests";

type Params = Promise<{ testId: string }>;

export function generateStaticParams() {
  return TESTS.map((t) => ({ testId: t.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { testId } = await params;
  return { title: getTest(testId)?.title ?? "Тест" };
}

export default async function QuizPage({ params }: { params: Params }) {
  const { testId } = await params;
  const test = getTest(testId);
  if (!test) notFound();
  if (test.status !== "available") return <ComingSoon testId={test.id} />;
  return <QuizRunner testId={test.id} />;
}
