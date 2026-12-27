import IdolGrid from "@/components/IdolGrid";
import { PageSection, PageTitle } from "@/components/PageParts";
import { getFavorites, getPageDescriptions } from "@/lib/content";

export default async function IdolsPage() {
  const [jpop, kpop, descriptions] = await Promise.all([
    getFavorites("jpop"),
    getFavorites("kpop"),
    getPageDescriptions("idols"),
  ]);

  return (
    <>
      <PageTitle>Idols</PageTitle>
      <PageSection title="J-pop" description={descriptions["j-pop"]}>
        <IdolGrid items={jpop} />
      </PageSection>
      <PageSection title="K-pop" description={descriptions["k-pop"]} index={2}>
        <IdolGrid items={kpop} />
      </PageSection>
    </>
  );
}
