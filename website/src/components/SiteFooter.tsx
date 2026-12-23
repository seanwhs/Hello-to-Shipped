import { Link } from "react-router-dom";

export function SiteFooter() {
  return (
    <footer className="border-t border-ink/10 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-sm font-bold text-ink">From Hello to Shipped</p>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            A complete Modern HTML &amp; CSS learning ecosystem — two books, a twelve-part
            tutorial series, a 3D box-model game, and a community library.
          </p>
        </div>
        <div>
          <p className="text-sm font-bold text-ink">Curriculum</p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-soft">
            <li><Link className="hover:text-brand-700" to="/books/main-book">Main Book (online)</Link></li>
            <li><Link className="hover:text-brand-700" to="/books/companion-workbook">Companion Workbook (online)</Link></li>
            <li><Link className="hover:text-brand-700" to="/tutorials">Tutorial series (12 parts)</Link></li>
            <li><Link className="hover:text-brand-700" to="/game">Box Quest 3D</Link></li>
            <li><Link className="hover:text-brand-700" to="/library">Library &amp; uploads</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold text-ink">About</p>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Written and built by <Link className="font-semibold text-brand-700 hover:underline" to="/about">Sean Wong</Link> —
            Enterprise Architect and ACTA-certified Technical Trainer based in Singapore.
            All content is Draft Edition; sample data is marked as sample data.
          </p>
        </div>
      </div>
      <div className="border-t border-ink/5 py-4 text-center text-xs text-ink-faint">
        Draft Edition · Built with React 19, Tailwind CSS, and React Three Fiber · Deployed on GitHub Pages
      </div>
    </footer>
  );
}
