import { TravelCatalog } from "@/components/TravelCatalog";
import { getDestinations } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DestinationsPage() {
  const { destinations, total, error } = await getDestinations({ limit: 50 });

  return <TravelCatalog type="destinations" initialResults={{ items: destinations, total, error }} />;
}
