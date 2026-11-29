export default function ComingSoonPage({ title }) {
  return (
    <section className="card stack">
      <h1 className="page-title">{title}</h1>
      <p className="muted">This page is built in a later step. You are logged in, so you can see it.</p>
    </section>
  );
}