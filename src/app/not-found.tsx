import Link from "next/link";

export default function NotFound() {
  return (
    <main className="section">
      <div className="wrap">
        <h1>Page not found</h1>
        <p>That page is not on the Summit Church website.</p>
        <Link className="btn" href="/">Return home</Link>
      </div>
    </main>
  );
}
