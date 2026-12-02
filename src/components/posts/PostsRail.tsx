import { ContactCard, RailPanel } from "@/components/layout/SideRail";
import { getAllPublications, getContactInfo } from "@/data/home";
import { PublicationFact } from "./PublicationFact";

/** Posts section's right column: a random publication fact and contact details. */
export async function PostsRail() {
  const [info, publications] = await Promise.all([getContactInfo(), getAllPublications()]);
  return (
    <RailPanel>
      <PublicationFact publications={publications} />
      <ContactCard info={info} />
    </RailPanel>
  );
}
