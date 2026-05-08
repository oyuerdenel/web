import React, { useEffect, useRef, useState } from "react";

type WithFlashOptions<P> = {
  duration?: number;
  thickness?: number;
  color?: string;
  iterations?: number;
  watch?: (props: P) => any[];
};

const thicknesses = ["", "ring-1", "ring-2", "ring-3", "ring-4"];

export function withFlash<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: WithFlashOptions<P> = {}
) {
  const {
    duration = 300,
    thickness = 2,
    iterations = 1,
    watch = (props: P) => [props],
  } = options;

  return function FlashComponent(props: P) {
    const [flash, setFlash] = useState(false);

    const prevDeps = useRef<any[] | null>(null);
    const deps = React.useMemo(() => watch(props), [props]);

    useEffect(() => {
      if (prevDeps.current === null) {
        prevDeps.current = deps;
        return;
      }

      const changed =
        prevDeps.current.length !== deps.length ||
        deps.some((dep, i) => !Object.is(dep, prevDeps.current?.[i]));

      prevDeps.current = deps;

      if (!changed) return;

      // Flash multiple times based on iterations
      let flashCount = 0;
      const flashInterval = setInterval(() => {
        setFlash(true);

        setTimeout(() => {
          setFlash(false);
          flashCount++;

          if (flashCount >= iterations) {
            clearInterval(flashInterval);
          }
        }, duration / iterations / 2); // Half duration for on, half for off
      }, duration / iterations);

      return () => clearInterval(flashInterval);
    }, [deps, duration, iterations]);

    return (
      <div
        className={`transition-shadow ${flash
            ? `${thicknesses[thickness]} ring-primary-500/45`
            : "ring-0 ring-transparent"
          }`}
        style={{
          transitionDuration: `${duration/iterations}ms`,
          borderRadius: "0.3rem",
        }}
      >
        <WrappedComponent {...props} />
      </div>
    );
  };
}