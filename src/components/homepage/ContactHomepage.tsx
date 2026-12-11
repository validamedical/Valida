export function ContactHomepage() {
  return (
    <section id="contact" aria-labelledby="contact-cta-heading" className="bg-white">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
      <div className="crystal-surface rounded-2xl border border-ocean-200 px-7 py-10 sm:px-10 lg:flex lg:items-end lg:justify-between lg:gap-12">
        <div className="max-w-2xl">
          <h2 id="contact-cta-heading" className="text-3xl font-semibold tracking-tight text-ocean-950 sm:text-4xl">Have a question about an assessment, referral or <span className="font-display font-normal italic text-ocean-700">device?</span></h2>
          <p className="mt-5 text-sm leading-6 text-ink-muted">Share what you already know, such as a referral or equipment recommendation, and we will help you find the right route.</p>
        </div>
        <a href="/contact" className="glass-blue-button mt-8 inline-flex shrink-0 items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold lg:mt-0">Choose an enquiry route</a>
      </div>
      </div>
    </section>
  );
}
