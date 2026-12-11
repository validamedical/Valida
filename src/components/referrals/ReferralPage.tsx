import { ReferralDeskPanel } from "@/components/referrals/ReferralDeskPanel";
import { ReferralForm } from "@/components/referrals/ReferralForm";
import { ReferralGuide } from "@/components/referrals/ReferralGuide";
import { ReferralHero } from "@/components/referrals/ReferralHero";
import { referralFormAnchor } from "@/components/referrals/referralContent";

export function ReferralPage() {
  return (
    <div className="bg-white text-ocean-950">
      <ReferralHero />

      {/* The form card overlaps the hero so it reads as the focus of the page. */}
      <section id={referralFormAnchor} aria-label="Referral form" className="relative z-10 mx-auto -mt-28 max-w-7xl scroll-mt-6 px-4 sm:px-10 lg:-mt-32 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ReferralForm />
          </div>
          <div className="lg:sticky lg:top-6 lg:col-span-4 lg:self-start">
            <ReferralDeskPanel />
          </div>
        </div>
      </section>

      <ReferralGuide />
    </div>
  );
}
