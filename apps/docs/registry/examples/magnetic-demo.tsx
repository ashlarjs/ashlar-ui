import { ArrowRightIcon } from "@ashlar-ui/ui/icons";
import { Button } from "@ashlar-ui/ui/components/button";
import { Magnetic } from "@ashlar-ui/ui/components/magnetic";

export default function MagneticDemo() {
  return (
    <div class="flex items-center gap-8 p-6">
      <Magnetic>
        <Button>
          Get started
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </Magnetic>
      <Magnetic strength={0.5} range={40}>
        <Button variant="secondary" size="icon" aria-label="Next">
          <ArrowRightIcon />
        </Button>
      </Magnetic>
    </div>
  );
}
