import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-6xl font-bold text-brand-300">404</p>
      <h1 className="mt-4 text-2xl font-bold text-ink">This page never shipped.</h1>
      <p className="mt-2 text-sm leading-6 text-ink-soft">
        The URL does not match anything in the curriculum. (If you refreshed a deep link on GitHub Pages and
        landed here, the deployed site should also have a 404.html fallback — this file doubles as it.)
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild><Link to="/">Back to the hub</Link></Button>
        <Button asChild variant="outline"><Link to="/tutorials">Tutorial series</Link></Button>
      </div>
    </div>
  );
}
