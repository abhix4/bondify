import { useId, type CSSProperties } from "react";
import css from "./programme.module.css";

export function Bells() {
  const id = useId();
  return (
    <svg viewBox="0 0 280 170">
      <defs>
        <g id={id} stroke="#895e28" fill="#efbf5c" strokeWidth="1.4">
          <path d="M-2 -83H2V-14H-2Z" />
          {Array.from({ length: 10 }, (_, i) => (
            <circle cy={-82 + i * 7.5} key={i} r="3.5" />
          ))}
          <circle cy="-9" r="7" />
          <circle cy="42" r="7" />
          <path d="M-29 40Q-15 29-16 12Q-14 0 0-1Q14 0 16 12Q15 29 29 40Z" />
          <path d="M-16 12H16M-20 30H20M-24 35H24" fill="none" />
          <path d="M-10 15L-5 26M0 15V26M10 15L5 26" stroke="#fff2bc" strokeWidth="4" />
          <ellipse cy="40" rx="29" ry="3" fill="#9c6026" />
          <circle cy="-6" r="4" fill="#d36f35" />
        </g>
      </defs>
      <path d="M3 4H277" stroke="currentColor" strokeWidth=".9" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${140 + (i - 1) * 72} 4) scale(${i === 1 ? 1.2 : 0.86})`}>
          <g className={css.bell}>
            <use href={"#" + id} y="83" />
          </g>
        </g>
      ))}
    </svg>
  );
}

export function Dial({ time }: { time: string }) {
  const [hours = 0, minutes = 0] = (time.split("T")[1] || "").split(":").map(Number);
  return (
    <svg viewBox="-125 -125 250 250" stroke="currentColor" fill="none">
      <circle r="121" strokeDasharray="1.3 4.46" />
      <circle r="115" />
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i} transform={"rotate(" + i * 15 + ")"}>
          <path d="M0 -69Q-20-89 0-113Q20-89 0-69Z" fill="#0b6962" />
          <path d="M0-108Q-14-86 0-84Q14-86 0-108Z" fill="#d1a14e" />
          <ellipse ry="7" rx="4" cy="-95" fill="#142743" />
          <path d="M0-82V-69" />
          {i % 2 === 0 && <circle r="2.5" cy="-60" fill="currentColor" />}
        </g>
      ))}
      <circle r="67" />
      <g strokeLinecap="round" fill="currentColor">
        <path
          strokeWidth="3"
          className={css.hand}
          style={{ rotate: hours * 30 + minutes / 2 + "deg" }}
          d="M0 5V-36"
        />
        <path
          strokeWidth="1.6"
          className={css.hand}
          style={{ rotate: minutes * 6 + "deg" }}
          d="M0 8V-48"
        />
        <circle r="4" />
      </g>
    </svg>
  );
}

export function Flame() {
  return (
    <svg viewBox="-130 -134 260 245" fill="none">
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} transform={"rotate(" + (i * 360) / 7 + ")"}>
          <ellipse rx="50" ry="91" cy="-12" stroke="currentColor" opacity=".43" />
          <path d="M0-110L4-100L0-93L-4-100Z" fill="currentColor" />
        </g>
      ))}
      <g className={css.flame}>
        <path d="M-21 18C-46-21-4-23-14-60C12-41 2-18 17-29Q41 1 21 18Z" fill="#df4f18" />
        <path d="M-16 18C-33-8-9-10-10-32Q-5-23 0-9L6-22Q23 4 16 18Z" fill="#ffbf39" />
        <path d="M-7 18Q-14 6 0-9Q9 0 8 18Z" fill="#fff2b1" />
      </g>
      <g fill="#fdae4c">
        <circle r="2.5" cx="-26" cy="-41" />
        <circle r="2" cx="5" cy="-57" />
        <circle r="1.6" cx="20" cy="-42" />
      </g>
      <path
        d="M-47 17H47L42 26H-42ZM-35 29H35L30 39H-30ZM-24 42H24L22 50H-22Z"
        fill="#b34226"
        stroke="currentColor"
      />
      <path d="M-16 17L-9 24L-2 17L5 24L12 17" stroke="currentColor" />
    </svg>
  );
}

export function Firework() {
  const id = useId();
  return (
    <svg viewBox="0 0 380 156" fill="none" stroke="#ffdb9d">
      <defs>
        <g id={id}>
          {Array.from({ length: 24 }, (_, i) => (
            <g transform={"rotate(" + i * 15 + ")"} key={i}>
              <path
                d={i % 2 ? "M0 -8V-47" : "M0 -5V-35"}
                strokeWidth=".9"
                strokeDasharray="2 1.5"
              />
              <circle r={i % 2 ? 1.5 : 1} cy={i % 2 ? -51 : -39} fill="currentColor" />
            </g>
          ))}
        </g>
      </defs>
      {[
        [66, 69, 1],
        [243, 43, 0.51],
        [306, 76, 1.1],
        [131, 85, 0.39],
      ].map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <g className={css.spark}>
            <use href={"#" + id} />
          </g>
        </g>
      ))}
    </svg>
  );
}

export function Road({ number, total }: { number: number; total: number }) {
  const progress = total > 1 ? (number - 1) / (total - 1) : 0.5;
  return (
    <div className={css.road} style={{ "--progress": progress } as CSSProperties}>
      <i />
      {Array.from({ length: total }, (_, i) => (
        <span data-here={i + 1 === number} key={i} />
      ))}
    </div>
  );
}

export function Garland() {
  const id = useId();
  return (
    <svg viewBox="0 0 396 124">
      <defs>
        <g id={id}>
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse rx="3.8" ry="6" cy="-5.5" key={i} transform={"rotate(" + i * 30 + ")"} />
          ))}
          <circle r="6" fill="#e85a0d" />
          <circle r="3" fill="#ffbf1f" />
        </g>
      </defs>
      {[0, 1, 2].map((k) => (
        <g key={k} transform={"translate(" + (k * 120 + 18) + " 16)"} className={css.chain}>
          {Array.from({ length: 11 }, (_, i) => (
            <use
              href={"#" + id}
              key={i}
              x={i * 12}
              y={i * (10 - i) * (k === 1 ? 2.9 : 1.85)}
              fill={i % 3 === 0 ? "#dc5017" : "#ffad17"}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
