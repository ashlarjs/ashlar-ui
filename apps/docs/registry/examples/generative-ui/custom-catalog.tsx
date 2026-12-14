import { ashlarLibrary, defineComponent, GenUIRenderer, s } from "@ashlar-ui/genui";
import { Badge } from "@ashlar-ui/ui/components/badge";
import { Card, CardContent } from "@ashlar-ui/ui/components/card";

const StockQuote = defineComponent({
  name: "StockQuote",
  group: "Finance",
  description: "Compact stock ticker row with symbol, price, and daily move.",
  props: s.object({
    symbol: s.string(),
    price: s.string(),
    delta: s.string(),
    positive: s.boolean().default(true),
  }),
  component: ({ props }) => (
    <Card>
      <CardContent class="flex items-center justify-between gap-3 py-3">
        <span class="font-mono text-ui font-semibold text-foreground">{props.symbol}</span>
        <div class="flex items-center gap-2">
          <span class="font-mono text-ui tabular-nums text-foreground">{props.price}</span>
          <Badge variant={props.positive ? "success" : "destructive"} size="sm">
            {props.delta}
          </Badge>
        </div>
      </CardContent>
    </Card>
  ),
});

const tradingLibrary = ashlarLibrary.extend([StockQuote]);

const SAMPLE = `root = Grid([aapl, nvda, msft], 3)
aapl = StockQuote("AAPL", "$228.40", "+1.4%", true)
nvda = StockQuote("NVDA", "$139.15", "+3.8%", true)
msft = StockQuote("MSFT", "$441.20", "-0.6%", false)`;

export default function CustomCatalogExample() {
  return (
    <div class="w-full max-w-2xl">
      <GenUIRenderer library={tradingLibrary} response={SAMPLE} />
    </div>
  );
}
