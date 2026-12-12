import { createSignal, onCleanup } from "solid-js";
import { FileUpload } from "@ashlar-ui/ui/components/file-upload";

export default function FileUploadProgress() {
  const [files, setFiles] = createSignal<File[]>([]);
  const [progress, setProgress] = createSignal<Record<string, number>>({});
  const timers = new Set<ReturnType<typeof setInterval>>();
  onCleanup(() => timers.forEach(clearInterval));
  // Stand-in for real uploads: each new file climbs to 100% at its own pace.
  const change = (next: File[]) => {
    const fresh = next.filter((f) => !(f.name in progress()));
    setFiles(next);
    for (const f of fresh) {
      setProgress((p) => ({ ...p, [f.name]: 0 }));
      const t = setInterval(() => {
        setProgress((p) => {
          const v = Math.min(100, (p[f.name] ?? 0) + 4 + Math.random() * 12);
          if (v >= 100) {
            clearInterval(t);
            timers.delete(t);
          }
          return { ...p, [f.name]: v };
        });
      }, 250);
      timers.add(t);
    }
  };
  return <FileUpload class="w-96 max-w-full" value={files()} onChange={change} progress={progress()} hint="Drop a few files to watch them upload" />;
}
