import { PortfolioWorkspace } from "@/components/PortfolioWorkspace";
import { getPublishedPortfolioData } from "@/lib/cms/queries";

export default async function Home() {
  const data = await getPublishedPortfolioData();
  return <PortfolioWorkspace data={data} />;
}
