import { useState } from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { Download, Loader2, RotateCw, Scan, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { ContentEntry } from "@/data/content";
import { formatScheduled } from "@/lib/calendar";
import { optimizedCreativeUrl } from "@/lib/creative-delivery";

function CreativeMedia({ entry }: { entry: ContentEntry }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [original, setOriginal] = useState(false);
  const [attempt, setAttempt] = useState(0);
  if (!entry.creativeAssetUrl) return null;
  const source = entry.creativeAssetUrl;
  const retry = () => { setFailed(false); setLoaded(false); setAttempt((value) => value + 1); };
  const loading = !loaded && !failed ? <Loader2 aria-label="Loading creative" className="pointer-events-none absolute left-1/2 top-1/2 size-5 animate-spin text-muted-foreground" /> : null;
  if (failed) return <div role="alert" className="p-6 text-center text-sm text-destructive"><p>Could not load this creative.</p><Button variant="outline" className="mt-3" onClick={retry}><RotateCw />Retry</Button></div>;
  if (entry.assetType === "video") return <div className="relative grid min-w-0 place-items-center"><video key={attempt} src={source} preload="metadata" controls playsInline onLoadedMetadata={() => setLoaded(true)} onError={() => setFailed(true)} className="creative-video" /></div>;
  return <TransformWrapper initialScale={1} minScale={1} maxScale={4} limitToBounds centerZoomedOut onZoomStart={() => setOriginal(true)} doubleClick={{ mode: "toggle", step: 1, animationTime: 0 }} wheel={{ wheelDisabled: true }} panning={{ velocityDisabled: true }} zoomAnimation={{ disabled: true }} autoAlignment={{ animationTime: 0 }}>
    {({ zoomIn, zoomOut, resetTransform }) => <>
      <div className="mb-2 flex justify-center gap-2">
        <Button variant="outline" size="icon" aria-label="Zoom out" title="Zoom out" onClick={() => zoomOut()}><ZoomOut /></Button>
        <Button variant="outline" size="icon" aria-label="Zoom in" title="Zoom in" onClick={() => { setOriginal(true); zoomIn(); }}><ZoomIn /></Button>
        <Button variant="outline" aria-label="Fit to screen" title="Reset zoom" onClick={() => resetTransform()}><Scan />Fit</Button>
        <Button asChild variant="outline" size="icon" aria-label="Open original" title="Open original"><a href={source} target="_blank" rel="noreferrer"><Download /></a></Button>
      </div>
      <div className="creative-image-stage relative">{loading}
        <TransformComponent wrapperClass="creative-zoom-wrapper" contentClass="creative-zoom-content">
          <img key={attempt} src={original ? source : optimizedCreativeUrl(source)} srcSet={original ? undefined : `${optimizedCreativeUrl(source, 600)} 600w, ${optimizedCreativeUrl(source, 1000)} 1000w, ${optimizedCreativeUrl(source, 1600)} 1600w`} sizes="(max-width: 640px) calc(100vw - 64px), 900px" fetchPriority="high" decoding="async" alt={entry.title} draggable={false} onLoad={() => setLoaded(true)} onError={() => { if (!original) setOriginal(true); else setFailed(true); }} className="creative-image" />
        </TransformComponent>
      </div>
    </>}
  </TransformWrapper>;
}

export function CreativeViewer({ entry, onClose }: { entry: ContentEntry | null; onClose: () => void }) {
  return <Dialog open={Boolean(entry)} onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="glass-panel creative-dialog rounded-3xl bg-card p-4 sm:p-5" onOpenAutoFocus={(event) => event.preventDefault()}>
      <DialogHeader className="min-w-0 pr-9 text-left">
        <DialogTitle className="break-words text-sm leading-snug">{entry?.title}</DialogTitle>
        <DialogDescription className="break-words font-mono text-[10px] uppercase">{entry?.format}{entry ? ` · ${formatScheduled(entry)}` : ""}</DialogDescription>
      </DialogHeader>
      {entry && <CreativeMedia key={`${entry.id}:${entry.creativeAssetUrl}`} entry={entry} />}
    </DialogContent>
  </Dialog>;
}