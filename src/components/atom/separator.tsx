export default function Separator({ className }: { className?: string }) {
  return (
    <div className={`border-t border-dashed border-content4 ${className || ""}`}></div>
  );
}
