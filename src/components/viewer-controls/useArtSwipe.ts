import { useLayoutEffect, useRef, type TouchEvent } from "react";

export function useArtSwipe(index: number, onSwitch: (step: number) => void) {
  const media = useRef<HTMLDivElement>(null);
  const start = useRef<{x:number;y:number;time:number} | null>(null);
  const animation = useRef<Animation | null>(null);
  const direction = useRef(0);
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function settle(offset = 0) {
    const node = media.current;
    if (!node) return;
    const from = offset ? offset + "px" : node.style.translate;
    node.style.translate = "";
    animation.current?.cancel();
    if (from && !reduced()) {
      animation.current = node.animate([{translate:from},{translate:"0px"}],
        {duration:240,easing:"cubic-bezier(.18,.78,.16,1)"});
    }
  }

  useLayoutEffect(() => {
    start.current = null;
    settle(direction.current * 42);
    direction.current = 0;
  }, [index]);

  function cancel() {
    start.current = null;
    settle();
  }

  return {media, handlers:{
    onTouchStart(e:TouchEvent) {
      if (e.touches.length !== 1 || (e.target as Element).closest("button,a,input,textarea")) return cancel();
      const finger = e.touches[0];
      start.current = {x:finger.clientX,y:finger.clientY,time:e.timeStamp};
    },
    onTouchMove(e:TouchEvent) {
      if (!start.current || !media.current) return;
      const dx = e.touches[0].clientX - start.current.x;
      const dy = e.touches[0].clientY - start.current.y;
      if (Math.abs(dy)>8 && Math.abs(dy)>Math.abs(dx)) return cancel();
      if (Math.abs(dx)<5 || reduced()) return;
      animation.current?.cancel();
      media.current.style.translate = dx+"px";
    },
    onTouchCancel:cancel,
    onTouchEnd(e:TouchEvent) {
      if (!start.current) return;
      const dx = e.changedTouches[0].clientX - start.current.x;
      const dy = e.changedTouches[0].clientY - start.current.y;
      const speed = Math.abs(dx)/Math.max(1,e.timeStamp-start.current.time);
      cancel();
      if (Math.abs(dx) <= Math.abs(dy)*1.25 || Math.abs(dx) < (speed > .5 ? 24 : 44)) return;
      if (e.cancelable) e.preventDefault();
      direction.current = dx<0?1:-1;
      onSwitch(direction.current);
    }
  }};
}
