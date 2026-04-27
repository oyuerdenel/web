import React, { useEffect, useRef, useState } from "react";

/**
 *
 */
type WithShakeOptions<P> = {
  duration?: number;
  amplitude?: number; // px
  totalFrames?: number;
  watch?: (props: P) => any[];
};

type Offset = { x: number; y: number };

const DIRECTIONS: Offset[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
  { x: 1, y: 1 },
  { x: -1, y: -1 },
  { x: 1, y: -1 },
  { x: -1, y: 1 },
];

/**
 *
 * @param WrappedComponent
 * @param options
 *  {
 *    duration: how long the shake should last (default: 400ms)
 *    amplitude: how far the shake should move (default: 6px)
 *    totalFrames: how many times to change direction during the shake (default: 20)
 *    watch: a function that picks which props to track for changes (default: tracks all props, but you can customize this for better performance)
 *  }
 * @returns
 */
export function withShake<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: WithShakeOptions<P> = {},
) {
  const {
    duration = 400,
    amplitude = 2,
    totalFrames = 20,
    watch = (props: P) => [props],
  } = options;

  return function ShakeComponent(props: P) {
    const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });

    const prevDeps = useRef<any[]>([]);
    const lastDir = useRef<number | null>(null);

    const deps = React.useMemo(() => watch(props), [props]);

    useEffect(() => {
      const changed =
        prevDeps.current.length !== deps.length ||
        deps.some((dep, i) => !Object.is(dep, prevDeps.current[i]));

      prevDeps.current = deps;

      if (!changed) return;

      let frame = 0;
      const intervalTime = duration / totalFrames;

      const interval = setInterval(() => {
        // pick a direction that's NOT the same as last one
        let nextIndex;
        do {
          nextIndex = Math.floor(Math.random() * DIRECTIONS.length);
        } while (nextIndex === lastDir.current);

        lastDir.current = nextIndex;

        const dir = DIRECTIONS[nextIndex];

        setOffset({
          x: dir.x * amplitude,
          y: dir.y * amplitude,
        });

        frame++;

        if (frame >= totalFrames) {
          clearInterval(interval);
          setOffset({ x: 0, y: 0 }); // reset
        }
      }, intervalTime);

      return () => clearInterval(interval);
    }, [deps]);

    useEffect(() => {
      prevDeps.current = deps;
    });

    const style: React.CSSProperties = {
      display: "inline-block",
      transform: `translate(${offset.x}px, ${offset.y}px)`,
      transition: "transform 40ms linear",
    };

    return (
      <div style={style}>
        <WrappedComponent {...props} />
      </div>
    );
  };
}