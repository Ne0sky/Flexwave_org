export default function Loading() {
  return (
    <main className="service-detail">
      <header className="service-detail-head">
        <span>Loading service...</span>
      </header>

      <section className="service-detail-intro">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-description" />
        <div className="skeleton skeleton-cover" />
      </section>

      <section className="service-detail-gallery">
        <div className="skeleton skeleton-project" />
        <div className="skeleton skeleton-project" />
      </section>
    </main>
  );
}