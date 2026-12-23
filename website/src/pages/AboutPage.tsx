import { Link } from "react-router-dom";
import { GraduationCap, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Badge variant="secondary" className="mb-4">About the author</Badge>
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Sean Wong</h1>
      <p className="mt-1 text-lg text-ink-soft">Enterprise Architect · AI-Native Full-Stack Developer · ACTA-certified Technical Trainer</p>

      <Card className="mt-8">
        <CardContent className="p-7">
          <p className="leading-7 text-ink">
            <strong>Sean Wong</strong> is an Enterprise Architect, AI-Native Full-Stack Developer, and
            ACTA-certified Technical Trainer based in Singapore. He works at the intersection of agentic AI
            engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes
            environments. Through training in Singapore and regulated industries, he helps engineers and
            technical leaders move from experimental AI pilots to resilient production systems.
          </p>
          <p className="mt-4 leading-7 text-ink-soft">
            Sean has spent years teaching front-end fundamentals to complete beginners and to senior
            engineers who discovered that nobody had ever actually explained the box model to them. That
            experience shaped this curriculum: nothing useful is hidden behind jargon, every claim is
            demonstrated with runnable code, and every chapter ends with something you can verify with your
            own eyes before you move on.
          </p>
          <p className="mt-4 leading-7 text-ink-soft">
            When he is not designing systems or teaching, Sean writes about the craft of shipping dependable
            software, mentors career-switchers into their first engineering roles, and maintains the
            SproutBox project you build in this curriculum. He can usually be found explaining to anyone who
            will listen why <code className="rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[13px] text-brand-700">margin: auto</code> is
            doing something completely different from what they think.
          </p>
        </CardContent>
      </Card>

      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {[
          {
            icon: GraduationCap, title: "Training",
            text: "ACTA-certified delivery in Singapore and regulated industries — from first hello to production system.",
          },
          {
            icon: ShieldCheck, title: "High-stakes systems",
            text: "Enterprise architecture for agentic AI and cybersecurity operations, where resilience is the feature.",
          },
          {
            icon: Sparkles, title: "From pilots to production",
            text: "Helping teams move experimental AI work into dependable, secure, observable systems.",
          },
        ].map(({ icon: Icon, title, text }) => (
          <Card key={title}>
            <CardContent className="p-5">
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h2 className="text-sm font-bold text-ink">{title}</h2>
              <p className="mt-1.5 text-sm leading-6 text-ink-soft">{text}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-brand-200 bg-brand-50 p-6">
        <h2 className="text-lg font-bold text-ink">Where to go next</h2>
        <p className="mt-1.5 text-sm leading-6 text-ink-soft">
          The whole curriculum is one continuous story. Start with the Main Book, or go hands-on with the
          tutorial series — both are complete right here.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button asChild><Link to="/books/main-book">Open the Main Book</Link></Button>
          <Button asChild variant="outline"><Link to="/tutorials">Start the series</Link></Button>
        </div>
      </div>
    </div>
  );
}
