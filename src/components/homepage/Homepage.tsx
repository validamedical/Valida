import { HeroHomepage } from "@/components/homepage/HeroHomepage";
import { HowWeHelpHomepage } from "@/components/homepage/HowWeHelpHomepage";
import { LatestPublications } from "@/components/homepage/LatestPublications";
import { LocationHomepage } from "@/components/homepage/LocationHomepage";
import { ReviewsHomepage } from "@/components/homepage/ReviewsHomepage";
import { TopProducts } from "@/components/homepage/showcase/TopProducts";
import { TopServices } from "@/components/homepage/showcase/TopServices";

export function Homepage() {
  return (
    <>
      <HeroHomepage />
      <TopProducts />
      <TopServices />
      <LocationHomepage />
      <HowWeHelpHomepage />
      <LatestPublications />
      <ReviewsHomepage />
    </>
  );
}
