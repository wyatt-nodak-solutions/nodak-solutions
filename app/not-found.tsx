import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap subhead service-head">
      <div className="kicker">404</div>
      <h1>That page couldn’t be found.</h1>
      <p>Explore recent projects or get in touch about yours.</p>
      <div className="actions">
        <Link href="/#work" className="button">
          View work
        </Link>
        <Link href="/#contact" className="under">
          Discuss a project
        </Link>
      </div>
    </div>
  );
}
