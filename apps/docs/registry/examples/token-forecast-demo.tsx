import { TokenForecast } from "@ashlar-ui/ui/components/token-forecast";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <TokenForecast
        title="Token Forecast"
        data={[21, 36, 30, 41, 64, 58, 72, 83].map((value, i) => ({
          label: "Day " + (i + 1),
          value,
          upper: i >= 5 ? value + 10 * (i - 4) : undefined,
          lower: i >= 5 ? value - 10 * (i - 4) : undefined,
        }))}
        format={(n) => n + "K"}
        observed={5}
        forecastLabel="Forecast"
      />
    </div>
  );
}
