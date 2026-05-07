import React, { useEffect, useRef, useState } from "react";

type WithFlashOptions<P> = {
  duration?: number;
  thickness?: number;
  color?: string;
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

      setFlash(true);

      const t = setTimeout(() => {
        setFlash(false);
      }, duration);

      return () => clearTimeout(t);
    }, [deps]);

    return (
      <div
        className={`transition-shadow ${
          flash
            ? `${thicknesses[thickness]} ring-primary-500/45`
            : "ring-0 ring-transparent"
        }`}
        style={{
          transitionDuration: `${duration}ms`,
          borderRadius: "0.3rem",
        }}
      >
        <WrappedComponent {...props} />
      </div>
    );
  };
}