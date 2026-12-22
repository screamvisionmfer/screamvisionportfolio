"use client";
import { newestFirst } from "@/data/grid-order";
import { isPageActive, observePageActivity } from "@/components/site-nav/pageActivity";

import { useModalFocus } from "@/components/viewer-controls/useModalFocus";
import { ViewerClose } from "@/components/viewer-controls/ViewerClose";

import { PortfolioImage as Image, mediaSource } from "@/components/portfolio-image/PortfolioImage";
import { CSSProperties, type ReactNode, PointerEvent as ReactPointerEvent, useCallback, useMemo, useEffect, useRef, useState } from "react";
import { SiteNav } from "@/components/site-nav/SiteNav";
import { FullscreenButton } from "@/components/fullscreen-button/FullscreenButton";
import { Illustration, illustrations } from "@/data/illustrations";
import styles from "./illustrationWorld.module.css";

const copies = [
  { id: "origin", x: 0, y: 0 },
  { id: "horizontal", x: 1, y: 0 },
  { id: "vertical", x: 0, y: 1 },
  { id: "diagonal", x: 1, y: 1 },
] as const;
const clampLoop = (value: number, size: number) => Math.abs(value) <= size / 2 ? value : ((value + size / 2) % size + size) % size - size / 2;

type PreviewProps={previousIndex:number;nextIndex:number;art:Illustration;index:number;total:number;onClose:()=>void;onSwitch:(direction:number)=>void};
export function IllustrationWorld({items=illustrations,title="Illustrations",storageKey="illustration-view-v1",toolbar,renderPreview,initialSelected=null}:{items?:Illustration[];title?:string;storageKey?:string;toolbar?:ReactNode;renderPreview?:(props:PreviewProps)=>ReactNode;initialSelected?:number|null}={}) {
 const cellCount=Math.max(48,Math.ceil(items.length/6)*6);
 const planeArtIndexes=copies.map(()=>Array.from({length:cellCount},(_,index)=>index%items.length));
  const [view, setView] = useState<"world" | "grid">("world");
  const gridRef = useRef<HTMLDivElement>(null);
  const gridScroll = useRef(0);
  const viewRef = useRef<"world" | "grid">("world");
  const worldRef = useRef<HTMLDivElement>(null);
  const planeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stageRef = useRef<HTMLElement>(null);
  const coordinateRef = useRef<HTMLElement>(null);
  const wakeRef = useRef<() => void>(() => {});
  const [visibleTiles, setVisibleTiles] = useState<Set<string>>(() => new Set());
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const velocity = useRef({ x: 0, y: 0 });
  const motion = useRef({ dragging: false, playMode: true, selected: false, reduced: false, grid: false });
  const worldSize = useRef({ width: 2800, height: 3734 });
  const pointer = useRef({ x: 0, y: 0, lastX: 0, lastY: 0, lastTime: 0, cameraX: 0, cameraY: 0, index: -1, moved: false, active: false });
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<number | null>(initialSelected);
  const [playMode, setPlayMode] = useState(true);
  const selectedArt = selected === null ? null : items[selected];

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      if (saved) {
        if (Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
          current.current = { x: saved.x, y: saved.y }; target.current = { ...current.current };
        }
        gridScroll.current = Number.isFinite(saved.scroll) ? Math.max(0, saved.scroll) : 0;
        if (saved.view === "grid") { motion.current.grid = true; setView("grid"); }
        if (typeof saved.drift === "boolean") setPlayMode(saved.drift);
      }
    } catch { /* Storage is optional in private browsing. */ }
    const save = () => {
      try { sessionStorage.setItem(storageKey, JSON.stringify({ ...current.current, view: viewRef.current, scroll: gridScroll.current, drift: motion.current.playMode })); } catch {}
    };
    window.addEventListener("pagehide", save);
    return () => { save(); window.removeEventListener("pagehide", save); };
  }, [storageKey]);
  useEffect(() => {
    viewRef.current = view; motion.current.grid = view === "grid";
    velocity.current = { x: 0, y: 0 };
    if (view === "grid" && gridRef.current) gridRef.current.scrollTop = gridScroll.current;
    wakeRef.current();
  }, [view]);

  useEffect(() => { motion.current.playMode = playMode; wakeRef.current(); }, [playMode]);
  useEffect(() => {
    motion.current.selected = selected !== null;
    if (selected !== null) velocity.current = { x: 0, y: 0 };
    wakeRef.current();
  }, [selected]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      setVisibleTiles((previous) => {
        const next = new Set(previous);
        entries.forEach((entry) => {
          const key = (entry.target as HTMLElement).dataset.artIndex!;
          if (entry.isIntersecting) { next.add(key); observer.unobserve(entry.target); }
        });
        return next.size === previous.size ? previous : next;
      });
    }, { root: stageRef.current, rootMargin: "750px" });
    worldRef.current?.querySelectorAll("[data-tile-key]").forEach((tile) => observer.observe(tile));
    return () => observer.disconnect();
  }, []);

  const grid = useMemo(() => newestFirst(items), [items]);
  const order = useMemo(() => view === "grid" ? grid.map(entry => entry.index) : items.map((_,i)=>i), [grid,items,view]);
  const position = selected === null ? 0 : order.indexOf(selected);
  const pending = useRef<number | null>(null);
  const switchRequest=useRef(0);
  const closePreview = useCallback(() => {
    switchRequest.current++;
    pending.current = null;
    setSelected(null);
  }, []);
  const switchArt = useCallback((direction: number) => {
    const destination = ((pending.current ?? position) + direction + order.length) % order.length;
    pending.current = destination;
    const next = order[destination];
    const request=++switchRequest.current;
    const candidate=items[next] as Illustration & {kind?:string;src?:string};
    const image=new window.Image();
    image.src=candidate.kind==="image"&&candidate.src?candidate.src:mediaSource(candidate.image,1600);
    void image.decode().catch(()=>{}).then(()=>{if(request===switchRequest.current){pending.current=null;setSelected(next);}});
  }, [items,order,position]);

  useEffect(() => {
    const syncWorldSize = () => {
      if (window.innerWidth <= 700) {
        worldSize.current = { width: 760, height: 4054*cellCount/48 };
      } else {
        const width = Math.max(2800, window.innerWidth + 900);
        const tileSize = (width - 324) / 6;
        worldSize.current = { width, height: Math.ceil(54*(cellCount/6) + tileSize * (cellCount/6)) };
      }
      stageRef.current?.style.setProperty("--world-width", String(worldSize.current.width));
      stageRef.current?.style.setProperty("--world-height", String(worldSize.current.height));
      wakeRef.current();
    };
    syncWorldSize();
    window.addEventListener("resize", syncWorldSize, { passive: true });
    let frame = 0;
    let running = isPageActive();
    let lastTime = performance.now();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncReducedMotion = () => { motion.current.reduced = reduceMotion.matches; wakeRef.current(); };
    syncReducedMotion();
    reduceMotion.addEventListener("change", syncReducedMotion);
    const render = (now: number) => {
      frame = 0;
      if (!running) return;
      if (motion.current.selected || motion.current.grid) {
        stageRef.current?.setAttribute("data-animation-active", "false");
        return;
      }
      const world = worldRef.current;
      if (world) {
        const { width, height } = worldSize.current;
        const delta = Math.min(32, Math.max(1, now - lastTime));
        lastTime = now;
        if (!motion.current.dragging && !motion.current.selected) {
          const speed = Math.hypot(velocity.current.x, velocity.current.y);
          if (speed > .003 && !motion.current.reduced) {
            target.current.x += velocity.current.x * delta;
            target.current.y += velocity.current.y * delta;
            const friction = Math.pow(.91, delta / 16.667);
            velocity.current.x *= friction;
            velocity.current.y *= friction;
          } else {
            velocity.current = { x: 0, y: 0 };
            if (motion.current.playMode && !motion.current.reduced) {
              target.current.x += .0275 * delta;
              target.current.y += .01 * delta;
            }
          }
        }
        const damping = motion.current.reduced ? 1 : 1 - Math.pow(.89, delta / 16.667);
        current.current.x += (target.current.x - current.current.x) * damping;
        current.current.y += (target.current.y - current.current.y) * damping;
        if (Math.abs(target.current.x - current.current.x) < .02) current.current.x = target.current.x;
        if (Math.abs(target.current.y - current.current.y) < .02) current.current.y = target.current.y;
        const wrappedX = clampLoop(current.current.x, width);
        const wrappedY = clampLoop(current.current.y, height);
        if (wrappedX !== current.current.x) {
          const shift = wrappedX - current.current.x;
          current.current.x = wrappedX;
          target.current.x += shift;
          if (pointer.current.active) pointer.current.cameraX += shift;
        }
        if (wrappedY !== current.current.y) {
          const shift = wrappedY - current.current.y;
          current.current.y = wrappedY;
          target.current.y += shift;
          if (pointer.current.active) pointer.current.cameraY += shift;
        }
        const sideX = wrappedX >= 0 ? 1 : -1;
        const sideY = wrappedY >= 0 ? 1 : -1;
        const positions = [[0, 0], [sideX, 0], [0, sideY], [sideX, sideY]];
        planeRefs.current.forEach((plane, index) => {
          if (!plane) return;
          const [x, y] = positions[index];
          const transform = `translate(calc(-50% + ${x * 100}%), calc(-50% + ${y * 100}%))`;
          if (plane.style.transform !== transform) plane.style.transform = transform;
        });
        const pixel=devicePixelRatio||1;
        world.style.transform = `translate(${-Math.round(current.current.x*pixel)/pixel}px, ${-Math.round(current.current.y*pixel)/pixel}px)`;
        const coordinates = `${Math.round(current.current.x).toString().padStart(4, "0")} / ${Math.round(current.current.y).toString().padStart(4, "0")}`;
        if (coordinateRef.current && coordinateRef.current.textContent !== coordinates) coordinateRef.current.textContent = coordinates;
      }
      const moving = (!motion.current.reduced && (motion.current.playMode || Math.hypot(velocity.current.x, velocity.current.y) > .003)) || Math.abs(target.current.x - current.current.x) > .02 || Math.abs(target.current.y - current.current.y) > .02;
      stageRef.current?.setAttribute("data-animation-active", String(moving));
      if (moving) frame = requestAnimationFrame(render);
    };
    wakeRef.current = () => {
      if (running && frame === 0) { lastTime = performance.now(); frame = requestAnimationFrame(render); }
    };
    const syncVisibility = () => {
      running = isPageActive();
      stageRef.current?.setAttribute("data-animation-active", String(running));
      lastTime = performance.now();
      if (running && frame === 0) frame = requestAnimationFrame(render);
      if (!running && frame !== 0) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    if (running) frame = requestAnimationFrame(render);
    const stopObservingActivity = observePageActivity(syncVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", syncWorldSize);
      stopObservingActivity();
      reduceMotion.removeEventListener("change", syncReducedMotion);
      wakeRef.current = () => {};
    };
  }, [cellCount]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!isPageActive()) return;
      if ((event.target as HTMLElement).closest("textarea,input,select")) return;
      if (selected !== null) {
        if (event.key === "Escape") closePreview();
        if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") switchArt(-1);
        if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") switchArt(1);
        return;
      }
      if (view === "grid" || (event.target as HTMLElement).closest("button, a, input")) return;
      if (event.key.startsWith("Arrow")) {
        event.preventDefault();
        const stage = stageRef.current?.getBoundingClientRect();
        if (!stage) return;
        const center = { x: stage.left + stage.width / 2, y: stage.top + stage.height / 2 };
        const destination = { x: center.x + target.current.x-current.current.x, y: center.y + target.current.y-current.current.y };
        const tiles = Array.from(worldRef.current?.querySelectorAll<HTMLElement>("[data-tile-key]") ?? []).map(node => {
          const r = node.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
        const origin = tiles.reduce((best, tile) => Math.hypot(tile.x-destination.x,tile.y-destination.y) < Math.hypot(best.x-destination.x,best.y-destination.y) ? tile : best, tiles[0] ?? center);
        const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
        const sign = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
        const next = tiles.map(tile => {
          const forward = (horizontal ? tile.x-origin.x : tile.y-origin.y) * sign;
          const cross = Math.abs(horizontal ? tile.y-origin.y : tile.x-origin.x);
          return { ...tile, score: forward > 20 ? Math.hypot(forward,cross) + cross * 2 : Infinity };
        }).sort((a,b) => a.score-b.score)[0];
        if (next && Number.isFinite(next.score)) {
          target.current = { x: current.current.x + next.x-center.x, y: current.current.y + next.y-center.y };
          velocity.current = { x: 0, y: 0 };
          motion.current.playMode = false;
          setPlayMode(false);
        }
      } else {
        const step = event.shiftKey ? 280 : 150;
        velocity.current = { x: 0, y: 0 };
        if (event.key.toLowerCase() === "a") target.current.x -= step;
        if (event.key.toLowerCase() === "d") target.current.x += step;
        if (event.key.toLowerCase() === "w") target.current.y -= step;
        if (event.key.toLowerCase() === "s") target.current.y += step;
      }
      wakeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [selected, switchArt, view, closePreview]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (event: WheelEvent) => {
      if (selected !== null || view === "grid" || (event.target as HTMLElement).closest("[data-ui]")) return;
      event.preventDefault();
      velocity.current = { x: 0, y: 0 };
      target.current.x += event.deltaX || event.deltaY * .58;
      target.current.y += event.deltaY * .72;
      wakeRef.current();
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [selected, view]);

  const pointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (view === "grid" || selected !== null || (event.target as HTMLElement).closest("a, [data-ui]")) return;
    const tile = (event.target as HTMLElement).closest<HTMLElement>("[data-art-index]");
    const now = performance.now();
    pointer.current = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, lastTime: now, cameraX: target.current.x, cameraY: target.current.y, index: tile ? Number(tile.dataset.artIndex) : -1, moved: false, active: true };
    velocity.current = { x: 0, y: 0 };
    motion.current.dragging = true;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const pointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!pointer.current.active) return;
    const dx = event.clientX - pointer.current.x;
    const dy = event.clientY - pointer.current.y;
    const now = performance.now();
    const delta = Math.max(8, now - pointer.current.lastTime);
    const instantX = -(event.clientX - pointer.current.lastX) / delta;
    const instantY = -(event.clientY - pointer.current.lastY) / delta;
    velocity.current.x = Math.max(-2.4, Math.min(2.4, velocity.current.x * .62 + instantX * .38));
    velocity.current.y = Math.max(-2.4, Math.min(2.4, velocity.current.y * .62 + instantY * .38));
    pointer.current.lastX = event.clientX;
    pointer.current.lastY = event.clientY;
    pointer.current.lastTime = now;
    if (Math.hypot(dx, dy) > 6) pointer.current.moved = true;
    target.current.x = pointer.current.cameraX - dx;
    target.current.y = pointer.current.cameraY - dy;
    wakeRef.current();
  };

  const pointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    if (!pointer.current.active) return;
    pointer.current.active = false;
    motion.current.dragging = false;
    setDragging(false);
    wakeRef.current();
    if (event.type !== "pointercancel" && !pointer.current.moved && pointer.current.index >= 0) {
      velocity.current = { x: 0, y: 0 };
      setSelected(pointer.current.index);
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return (
    <main ref={stageRef} className={styles.stage} style={{"--plane-rows":cellCount/6,"--mobile-plane-rows":cellCount/3} as CSSProperties} data-view={view} data-dragging={dragging} data-preview={selected !== null} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp}>
      <div className={styles.ambient} aria-hidden="true" />
      <div ref={worldRef} hidden={view !== "world"} className={styles.world} aria-label="Infinite illustration world">
        {copies.map((copy, copyIndex) => (
          <div key={copy.id} ref={(node) => { planeRefs.current[copyIndex] = node; }} className={styles.plane} style={{ transform: `translate(calc(-50% + ${copy.x * 100}%), calc(-50% + ${copy.y * 100}%))` }} aria-hidden={copyIndex !== 0}>
            {planeArtIndexes[copyIndex].map((artIndex, cellIndex) => {
              const art = items[artIndex];
              const tileKey = `${copy.id}-${cellIndex}`;
              return <ArtTile paused={selected!==null} key={tileKey} tileKey={tileKey} visible={visibleTiles.has(String(artIndex))} art={art} index={artIndex} />;
            })}
          </div>
        ))}
      </div>
      {view === "grid" && <div ref={gridRef} className={styles.archiveGrid} data-ui aria-label="Illustration grid" onScroll={(event) => { gridScroll.current = event.currentTarget.scrollTop; }}>
        <div className={styles.gridHeading}><h1>{title}</h1><span>{items.length} artworks</span></div>
        <div className={styles.gridItems}>{grid.map(({item:art,index},rank) => <div key={art.id} className={styles.gridCell}><button type="button" className={styles.gridItem} onClick={() => setSelected(index)} aria-label={`Inspect ${art.title}`}>
          <span className={styles.gridImage}><GalleryMedia art={art} paused={selected!==null} sizes="(max-width:700px) 45vw, 23vw"/></span>
          <span className={styles.gridCaption}><small>{String(rank + 1).padStart(2, "0")}</small><strong>{art.title}</strong><span>{(art.medium==="AI video"||art.medium==="Video")?"▶":"↗"}</span></span>
        </button><ClipLink art={art}/></div>)}</div>
      </div>}
      {toolbar}
      <div className={styles.viewSwitch} data-ui><button type="button" onClick={() => setView(view === "world" ? "grid" : "world")} aria-label={view === "world" ? "Switch to grid view" : "Switch to explore view"}><span aria-hidden="true">{view === "world" ? "▦" : "⊹"}</span>{view === "world" ? "Grid" : "Explore"}</button><div className={styles.fullscreenDock}><FullscreenButton allowFallback/></div></div>
      <div className={styles.vignette} aria-hidden="true" />

      <div data-ui><SiteNav /></div>

      <div className={styles.hud} data-ui>
        <div><span>{title}</span><strong ref={coordinateRef}>0000 / 0000</strong></div>
        <button type="button" data-active={playMode} onClick={() => setPlayMode((value) => !value)}><i /> {playMode ? "Drift on" : "Drift off"}</button>
      </div>
      <p className={styles.controls} data-ui><span>Drag / Scroll</span><span>Arrow keys · Next artwork</span><span>Click to inspect</span></p>

      {selectedArt && (renderPreview ? renderPreview({
        art:selectedArt, index:position, total:items.length, onClose:closePreview, onSwitch:switchArt,
        previousIndex:order[(position+order.length-1)%order.length],
        nextIndex:order[(position+1)%order.length],
      }) : <Preview art={selectedArt} index={position} total={items.length} onClose={closePreview} onSwitch={switchArt}/>)}
    </main>
  );
}

function GalleryMedia({art,paused,sizes}:{art:Illustration;paused:boolean;sizes:string}){
 const video=useRef<HTMLVideoElement>(null);
 const media=art as Illustration & {youtubeId?:string;kind?:string;src?:string};
 useEffect(()=>{
  const player=video.current;if(!player)return;
  let visible=false;
  const sync=()=>{if(visible&&!paused&&isPageActive()&&!document.hidden)void player.play().catch(()=>{});else player.pause();};
  const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;sync();},{threshold:.05});
  observer.observe(player);document.addEventListener("visibilitychange",sync);const stop=observePageActivity(sync);
  return()=>{observer.disconnect();document.removeEventListener("visibilitychange",sync);stop();player.pause();};
 },[art.id,paused]);
 return media.kind==="video"&&media.src?<><video ref={video} className={styles.tileVideo} src={media.src} poster={art.image} aria-label={art.title} muted loop playsInline preload="none"/>{media.youtubeId&&<>
<i className={styles.clipEdge} aria-hidden="true"/> </>}</>:<Image src={mediaSource(art.image)} alt={art.title} fill sizes={sizes} loading="eager" draggable="false"/>;
}

function ClipLink({art}:{art:Illustration & {youtubeId?:string}}) {
  if (!art.youtubeId) return null;
  return <a className={styles.clipLink} href={`https://www.youtube.com/watch?v=${art.youtubeId}`} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${art.title} on YouTube`} draggable={false}>
  <svg className={styles.clipBadge} viewBox="0 0 28 20" aria-hidden="true">
   <path fill="#ff0033" d="M27.4 3.2A3.5 3.5 0 0 0 25 .7C22.8 0 14 0 14 0S5.2 0 3 .7A3.5 3.5 0 0 0 .6 3.2C0 5.4 0 10 0 10s0 4.6.6 6.8A3.5 3.5 0 0 0 3 19.3c2.2.7 11 .7 11 .7s8.8 0 11-.7a3.5 3.5 0 0 0 2.4-2.5C28 14.6 28 10 28 10s0-4.6-.6-6.8Z"/>
   <path fill="white" d="M11.2 5.8v8.4l7.3-4.2z"/>
  </svg>
  </a>;
}

function ArtTile({ art, index, tileKey, visible,paused }: { art: Illustration; index: number; tileKey: string; visible: boolean;paused:boolean }) {
  return (
    <div className={styles.tile} data-art-index={index} data-tile-key={tileKey} style={{ "--tile-accent": art.accent } as CSSProperties} tabIndex={-1}>
      {visible && <GalleryMedia art={art} paused={paused} sizes="(max-width:700px) 238px, 420px"/>}
      <span><b>{String(index + 1).padStart(2, "0")}</b><strong>{art.title}</strong><i>{(art.medium==="AI video"||art.medium==="Video")?"▶ VIDEO":art.year}</i></span>
    {visible && <ClipLink art={art}/>}
    </div>
  );
}

function Preview({ art, index, total, onClose, onSwitch }: { art: Illustration; index: number; total: number; onClose: () => void; onSwitch: (direction: number) => void }) {
  const modal = useModalFocus<HTMLElement>(true);
  const swipe=useRef<{x:number;y:number}|null>(null);
  return (
    <section ref={modal} role="dialog" aria-modal="true" tabIndex={-1} className={styles.preview} onTouchStart={e=>{swipe.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchEnd={e=>{const start=swipe.current;swipe.current=null;if(!start)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)){e.preventDefault();onSwitch(dx<0?1:-1);}}} style={{ "--preview-accent": art.accent } as CSSProperties} data-ui aria-label={`${art.title} full preview`}>
      <div className={styles.previewImage}><Image src={mediaSource(art.image,1600)} alt={art.title} fill sizes="90vw" priority draggable="false" unoptimized /></div>
      <div className={styles.previewInfo}>
        <span>{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
        <h1>{art.title}</h1>
        <p>{art.medium} · {art.year}</p>
      </div>
      <ViewerClose onClose={onClose} />
      <div className={styles.previewControls}>
        <button type="button" onClick={() => onSwitch(-1)} aria-label="Previous illustration">←</button>
        <div><span style={{ transform: `scaleX(${(index + 1) / total})` }} /></div>
        <button type="button" onClick={() => onSwitch(1)} aria-label="Next illustration">→</button>
      </div>
    </section>
  );
}
