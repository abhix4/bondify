export default function DesignFrame({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 300 350" aria-hidden="true">
      <path
        d="M25 10 Q50 -5 75 10 T125 10 T175 10 T225 10 T275 10
            Q290 10 290 25 Q305 50 290 75 T290 125 T290 175 T290 225 T290 275 T290 325
            Q290 340 275 340 Q250 355 225 340 T175 340 T125 340 T75 340 T25 340
            Q10 340 10 325 Q-5 300 10 275 T10 225 T10 175 T10 125 T10 75 T10 25
            Q10 10 25 10Z"
      />
    </svg>
  );
}
