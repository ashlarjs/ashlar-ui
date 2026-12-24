import { CacheFlow } from "@ashlar-ui/ui/components/cache-flow";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-2xl">
      <CacheFlow
        title="Cache Flow"
        sources={[
          { id: "q", label: "Search", hits: 43, misses: 8 },
          { id: "a", label: "Chat", hits: 7, misses: 12 },
        ]}
        cacheLabel="Cache"
        hitLabel="Served"
        missLabel="Forwarded"
      />
    </div>
  );
}
