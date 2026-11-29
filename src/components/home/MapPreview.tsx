import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { MapArt } from "./MapArt";

function InfoCard() {
  return (
    <div className="flex w-full flex-col gap-2.5 rounded-2xl border border-line bg-card px-5 py-4 shadow-[0_12px_32px_rgba(90,74,59,0.14)] sm:w-fit lg:px-[22px] lg:py-[18px]">
      <p className="font-heading text-[0.9375rem] font-semibold">12 trails · 85 marked spots</p>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        <li className="flex items-center gap-1.5">
          <Icon name="map-pin" size={18} className="text-sky" /> Species sightings
        </li>
        <li className="flex items-center gap-1.5">
          <Icon name="map-pin" size={18} className="text-moss" /> Landmarks
        </li>
      </ul>
    </div>
  );
}

export function MapPreview() {
  return (
    <section aria-labelledby="map-heading" className="relative overflow-hidden pb-12 pt-14 lg:flex lg:min-h-[720px] lg:items-center lg:py-0">
      <div className="container-site relative z-10">
        <div className="flex max-w-[480px] flex-col gap-[18px] lg:gap-7">
          <p className="eyebrow text-accent">Interactive map</p>
          <h2 id="map-heading" className="font-heading text-h2 font-bold leading-[1.15] tracking-[-0.005em]">
            Find your way through the Arboretum
          </h2>
          <p className="max-w-[420px] text-muted">
            Trails, landmarks and the spots where each species was recorded, all on one map.
          </p>
          <Button href="/map" className="w-full sm:w-auto sm:self-start">
            Open the map
          </Button>
          <div className="hidden lg:block">
            <InfoCard />
          </div>
        </div>
      </div>

      {/* Whole preview opens the map for pointer users; keyboard users get the button above. */}
      <Link
        href="/map"
        tabIndex={-1}
        aria-hidden="true"
        className="mt-7 block h-[300px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_35%)] md:h-[420px] lg:absolute lg:inset-y-0 lg:left-[40%] lg:right-0 lg:mt-0 lg:h-auto lg:[mask-image:linear-gradient(to_right,transparent,black_22%)]"
      >
        <MapArt className="h-full w-full scale-[1.15] object-cover md:scale-100 lg:h-[640px] lg:w-[880px] lg:translate-y-10" />
      </Link>

      <div className="container-site mt-5 lg:hidden">
        <InfoCard />
      </div>
    </section>
  );
}
