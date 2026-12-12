import { Banner } from "@ashlar-ui/ui/components/banner";

export default function BannerDemo() {
  return (
    <div class="flex w-full flex-col gap-3">
      <Banner href="#" class="rounded-lg">
        Version 2 is out: faster sync and offline mode.
      </Banner>
      <Banner tone="neutral" dismissible class="rounded-lg">
        Scheduled maintenance on Sunday, 02:00–03:00 UTC.
      </Banner>
      <Banner tone="warning" class="rounded-lg">
        Your trial ends in 3 days.
      </Banner>
    </div>
  );
}
