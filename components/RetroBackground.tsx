export function RetroBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -inset-6 pixel-grid-drift" />
      <div className="absolute inset-0 crt-scanlines" />
      <div className="absolute top-24 left-[8%] w-2 h-2 bg-primary pixel-float-slow" />
      <div className="absolute top-40 right-[10%] w-3 h-3 bg-secondary pixel-float-med" />
      <div className="absolute top-[42%] left-[4%] w-2 h-2 bg-rarity-rare pixel-twinkle" />
      <div className="absolute top-[55%] right-[6%] w-2 h-2 bg-rarity-epic pixel-float-slow" />
      <div className="absolute bottom-32 left-[14%] w-3 h-3 bg-primary pixel-twinkle" />
      <div className="absolute bottom-20 right-[16%] w-2 h-2 bg-secondary pixel-float-med" />
    </div>
  );
}
