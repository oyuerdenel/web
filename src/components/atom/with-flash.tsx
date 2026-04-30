import React, { useEffect, useRef, useState } from "react";

type WithFlashOptions<P> = {
  duration?: number;
  color?: string;
  watch?: (props: P) => any[]; // 👈 pick what to track
};

export function withFlash<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: WithFlashOptions<P> = {}
) {
  const {
    duration = 500,
    watch = (props: P) => [props], // fallback (not ideal, but safe)
  } = options;

  return function FlashComponent(props: P) {
    const [flash, setFlash] = useState(false);

    const prevDeps = useRef<any[]>([]);
    const deps = watch(props);

    useEffect(() => {
        const changed =
        prevDeps.current.length === 0 ||
        deps.some((dep, i) => dep !== prevDeps.current[i]);

      if (changed) {
        setFlash(true);
        const t = setTimeout(() => setFlash(false), duration);
        return () => clearTimeout(t);
      }

      prevDeps.current = deps;
    }, deps);

    // keep ref updated after render
    useEffect(() => {
      prevDeps.current = deps;
    });
    return (
      <div
        className={`transition-shadow ${
          flash ? "ring-2 ring-primary-500/45" : "ring-0 ring-transparent"
        }`}
        style={{
          transitionDuration: `${duration}ms`,
          borderRadius: "0 0.3rem 0.3rem 0",
        }}
      >
        <WrappedComponent {...props} />
      </div>
    );
  };
}