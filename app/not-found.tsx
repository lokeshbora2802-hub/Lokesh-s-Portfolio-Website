import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="not-found shell">
      <p className="section-label">404 / NOT FOUND</p>
      <h1>THIS PAGE<br/>DOESN&apos;T EXIST.</h1>
      <Link className="button button-dark" href="/">RETURN HOME</Link>
    </main>
  );
}
