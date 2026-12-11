import { ServiceSection } from "@/components/services/ServiceSection";
import { ServicesCta } from "@/components/services/ServicesCta";
import { ServicesHero } from "@/components/services/ServicesHero";
import { ServicesJourney } from "@/components/services/ServicesJourney";
import { ServicesNav } from "@/components/services/ServicesNav";
import { serviceGroups } from "@/components/services/servicesData";

export function ServicesPage() {
  return (
    <div className="bg-white text-ocean-950">
      <ServicesHero />
      <ServicesNav />
      {serviceGroups.map((service, index) => (
        <ServiceSection key={service.id} service={service} index={index} />
      ))}
      <ServicesJourney />
      <ServicesCta />
    </div>
  );
}
