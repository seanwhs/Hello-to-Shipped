import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, CheckCircle2, Info, PartyPopper, RotateCcw, Target, Trophy, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChallengeScene,
  LearnScene,
  QuizScene,
  QUIZ,
  LAYERS,
  totalWidth,
  type Challenge,
} from "@/game/BoxQuest";
import { cn } from "@/lib/utils";

const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

function makeChallenge(): Challenge {
  // Targets are solvable integers; the arithmetic is border-box (Ch. 5).
  return { content: rand(80, 200), padding: rand(8, 32), border: rand(1, 6) };
}

export function GamePage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<Challenge>(makeChallenge);
  const [spec, setSpec] = useState<Challenge>({ content: 120, padding: 16, border: 2 });
  const [solvedAt, setSolvedAt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [rounds, setRounds] = useState(0);

  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const question = QUIZ[qIndex % QUIZ.length];

  const target = totalWidth(challenge);
  const current = totalWidth(spec);
  const ok = current === target;
  const selectedLayer = useMemo(() => LAYERS.find((l) => l.id === selected) ?? null, [selected]);

  const checkChallenge = () => {
    setRounds((r) => r + 1);
    if (ok) {
      setScore((s) => s + 1);
      setSolvedAt(Date.now());
    }
  };
  const nextChallenge = () => {
    setChallenge(makeChallenge());
    setSolvedAt(null);
  };

  const pick = (id: string) => {
    setPicked(id);
    if (id === question.answer) setQuizScore((s) => s + 1);
  };
  const nextQuestion = () => {
    setPicked(null);
    setQIndex((q) => (q + 1) % QUIZ.length);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-8 max-w-3xl">
        <Badge variant="accent" className="mb-3">Box Quest 3D · React Three Fiber</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          The 3D Box-Model Lab
        </h1>
        <p className="mt-3 leading-7 text-ink-soft">
          The book's most important chapter, made touchable: the four layers of every CSS box, floating in
          3D. Learn the model by clicking layers, build boxes to spec in the Challenge, and test yourself in
          the Quiz. Everything here maps to Chapter 5 of the Main Book and Lab 04 of the Workbook.
        </p>
      </header>

      <Tabs defaultValue="learn" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="learn"><Info className="mr-1.5 h-4 w-4" aria-hidden /> Learn</TabsTrigger>
          <TabsTrigger value="challenge"><Target className="mr-1.5 h-4 w-4" aria-hidden /> Challenge</TabsTrigger>
          <TabsTrigger value="quiz"><Trophy className="mr-1.5 h-4 w-4" aria-hidden /> Quiz</TabsTrigger>
        </TabsList>

        {/* ── Learn ── */}
        <TabsContent value="learn">
          <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
            <Card className="overflow-hidden">
              <div className="h-[26rem] sm:h-[30rem]">
                <LearnScene selected={selected} onSelect={setSelected} />
              </div>
            </Card>
            <div className="space-y-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm font-bold uppercase tracking-wide text-ink-faint">The four layers</p>
                  <ul className="mt-3 space-y-2">
                    {LAYERS.map((l) => (
                      <li key={l.id}>
                        <button
                          onClick={() => setSelected(l.id)}
                          className={cn(
                            "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-semibold transition-colors",
                            selected === l.id
                              ? "border-brand-500 bg-brand-50 text-brand-700"
                              : "border-ink/10 text-ink hover:bg-brand-50",
                          )}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full"
                            style={{ background: l.color }}
                            aria-hidden
                          />
                          {l.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              {selectedLayer ? (
                <Card className="animate-rise-in">
                  <CardContent className="p-5">
                    <p className="mb-1.5 text-sm font-bold text-brand-700">{selectedLayer.label}</p>
                    <p className="text-sm leading-6 text-ink-soft">{selectedLayer.info}</p>
                    <Button asChild size="sm" variant="link" className="mt-2 px-0">
                      <Link to="/books/main-book?chapter=ch05">
                        <BookOpen className="h-4 w-4" aria-hidden /> Read Chapter 5
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <p className="rounded-xl border border-dashed border-brand-300 p-4 text-sm text-ink-soft">
                  Drag to orbit, scroll to zoom, and click a layer to learn what it does.
                </p>
              )}
            </div>
          </div>
        </TabsContent>

        {/* ── Challenge ── */}
        <TabsContent value="challenge">
          <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
            <Card className="overflow-hidden">
              <div className="h-[26rem] sm:h-[30rem]">
                <ChallengeScene c={spec} ok={ok} />
              </div>
            </Card>
            <div className="space-y-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm font-bold uppercase tracking-wide text-ink-faint">Target (border-box)</p>
                  <p className="mt-1 text-3xl font-bold text-brand-700">
                    {target}px
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    content {challenge.content} + 2×{challenge.padding} padding + 2×{challenge.border} border
                  </p>
                  <div className="mt-4 space-y-3">
                    <label className="block text-sm font-semibold text-ink">
                      Content width: <span className="font-mono text-brand-700">{spec.content}px</span>
                      <input
                        type="range"
                        min={8}
                        max={220}
                        value={spec.content}
                        onChange={(e) => { setSpec({ ...spec, content: Number(e.target.value) }); setSolvedAt(null); }}
                        className="mt-1 w-full accent-brand-500"
                      />
                    </label>
                    <label className="block text-sm font-semibold text-ink">
                      Padding (per side): <span className="font-mono text-brand-700">{spec.padding}px</span>
                      <input
                        type="range"
                        min={0}
                        max={40}
                        value={spec.padding}
                        onChange={(e) => { setSpec({ ...spec, padding: Number(e.target.value) }); setSolvedAt(null); }}
                        className="mt-1 w-full accent-brand-500"
                      />
                    </label>
                    <label className="block text-sm font-semibold text-ink">
                      Border (per side): <span className="font-mono text-brand-700">{spec.border}px</span>
                      <input
                        type="range"
                        min={0}
                        max={10}
                        value={spec.border}
                        onChange={(e) => { setSpec({ ...spec, border: Number(e.target.value) }); setSolvedAt(null); }}
                        className="mt-1 w-full accent-brand-500"
                      />
                    </label>
                  </div>
                  <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-sm text-ink">
                    Your box renders at{" "}
                    <span className={cn("font-mono font-bold", ok ? "text-brand-700" : "text-accent-ink")}>
                      {current}px
                    </span>{" "}
                    — width + 2×padding + 2×border.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" onClick={checkChallenge} disabled={solvedAt !== null}>
                      Check answer
                    </Button>
                    <Button size="sm" variant="outline" onClick={nextChallenge}>
                      <RotateCcw className="h-4 w-4" aria-hidden /> New target
                    </Button>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <p className="flex items-center gap-2 text-sm font-bold text-ink">
                    <Trophy className="h-4 w-4 text-gold-ink" aria-hidden /> Score: {score}/{rounds}
                  </p>
                  {solvedAt !== null && (
                    <p className={cn("mt-2 flex items-center gap-2 text-sm font-semibold", ok ? "text-brand-700" : "text-accent-ink")}>
                      {ok ? (
                        <>
                          <PartyPopper className="h-4 w-4" aria-hidden />
                          Nailed it — the box snapped green at exactly {target}px.
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4" aria-hidden />
                          Not {target}px yet — check your arithmetic (remember: both sides count).
                        </>
                      )}
                    </p>
                  )}
                  {!ok && solvedAt !== null && (
                    <p className="mt-1 text-xs text-ink-soft">
                      Off by {Math.abs(current - target)}px. {current > target ? "Shrink something." : "Grow something."}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* ── Quiz ── */}
        <TabsContent value="quiz">
          <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
            <Card className="overflow-hidden">
              <div className="h-[26rem] sm:h-[30rem]">
                <QuizScene answer={question.answer} onPick={pick} />
              </div>
            </Card>
            <div className="space-y-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                    Question {qIndex + 1} of {QUIZ.length}
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-ink">{question.question}</p>
                  <p className="mt-2 text-xs text-ink-soft">
                    Click the matching layer in the 3D scene (or a chip below).
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {LAYERS.map((l) => (
                      <button
                        key={l.id}
                        onClick={() => pick(l.id)}
                        disabled={picked !== null}
                        className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-brand-50 disabled:opacity-50"
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                  {picked !== null && (
                    <div
                      className={cn(
                        "mt-4 rounded-lg p-3 text-sm leading-6",
                        picked === question.answer ? "bg-brand-50 text-ink" : "bg-accent-soft/60 text-ink",
                      )}
                    >
                      <p className={cn("flex items-center gap-1.5 font-bold", picked === question.answer ? "text-brand-700" : "text-accent-ink")}>
                        {picked === question.answer ? (
                          <><CheckCircle2 className="h-4 w-4" aria-hidden /> Correct!</>
                        ) : (
                          <><XCircle className="h-4 w-4" aria-hidden /> Not quite — the answer is {question.answer.toUpperCase()}.</>
                        )}
                      </p>
                      <p className="mt-1 text-ink-soft">{question.explain}</p>
                      <Button size="sm" className="mt-3" onClick={nextQuestion}>
                        Next question
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <p className="flex items-center gap-2 text-sm font-bold text-ink">
                    <Trophy className="h-4 w-4 text-gold-ink" aria-hidden /> Quiz score: {quizScore}/{QUIZ.length}
                  </p>
                  <Button asChild size="sm" variant="link" className="mt-1 px-0">
                    <Link to="/books/companion-workbook?chapter=lab04">Try Workbook Lab 04 — Box Model Autopsy</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
