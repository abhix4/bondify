import { useId } from "react";
import css from "./suite.module.css";

// Two separate chains keep the lamp silhouettes clear of the typesetting.
export function Canopy({ night }: { night: boolean }) {
  const bud = useId();
  return (
    <div aria-hidden className={css.canopy}>
      {[-1, 1].map((side) => (
        <svg
          key={side}
          viewBox="0 0 68 248"
          stroke={night ? "#f5c471" : "#91612a"}
          strokeWidth=".8"
          fill="none"
        >
          {night ? (
            <g>
              <path d="M17 0V82M50 0V39M36 0V156" strokeDasharray="1.2 2.4" />
              <g fill="#ffe0a2">
                <path d="M52 35Q39 50 56 60Q31 58 43 39Z" />
                {[
                  [17, 93, 1.1],
                  [36, 159, 0.77],
                  [13, 209, 0.53],
                  [49, 121, 0.32],
                  [33, 67, 0.32],
                  [10, 52, 0.4],
                ].map(([x, y, z]) => (
                  <g key={x} transform={`translate(${x} ${y}) scale(${z})`}>
                    <path className={css.star} d="M0-13Q1 0 9 0Q1 0 0 13Q-1 0-9 0Q-1 0 0-13Z" />
                    <circle r="12" strokeDasharray="1 5" fill="none" />
                  </g>
                ))}
              </g>
            </g>
          ) : (
            <>
              <defs>
                <g id={bud + (side + 1)}>
                  <path
                    d="M-2 0Q-11 4-5 9Q-2 11 0 6Q3 11 5 9Q11 5 2 0Z"
                    fill="#fffef8"
                    stroke="#bdab81"
                  />
                  <path d="M-3 1Q-7 8 0 8Q8 8 3 1" fill="#fff" stroke="#d8cbaa" />
                </g>
              </defs>
              <path d="M14 -2V172M50 0V99" strokeWidth="3" strokeDasharray="1 2" />
              {Array.from({ length: 19 }, (_, i) => (
                <use
                  key={i}
                  href={"#" + bud + (side + 1)}
                  transform={`translate(14 ${i * 9}) rotate(${i % 2 ? 17 : -13})`}
                />
              ))}
              <g fill="#ce5e23">
                {[25, 77, 130, 167].map((y) => (
                  <path
                    key={y}
                    transform={"translate(14 " + y + ")"}
                    d="M0-4L7-7L5-2L10 1L4 3L6 7L-1 5L-6 8L-5 3L-10-1L-5-3L-7-8Z"
                  />
                ))}
              </g>
              <g fill="#c49039">
                <path d="M14 176L5 192H23ZM14 198L2 222H26ZM49 58Q42 71 49 80Q57 71 49 58Z" />
                <circle cx="14" cy="194" r="3" />
                <circle cx="49" cy="84" r="3" />
                <path d="M49 87L35 121H63ZM32 119Q49 140 66 119ZM42 131H56L49 136ZM22 188H6M3 218H25" />
              </g>
              <path
                d="M32 118Q25 114 30 104Q30 109 33 112T32 118ZM65 118Q59 114 66 103Q65 108 68 112T65 118Z"
                fill="#f9bf4a"
                stroke="#eb821e"
              />
              <path d="M5 214H23M8 209H20M35 122H63M47 94L41 118M12 177L8 192" stroke="#ffdd86" />
            </>
          )}
        </svg>
      ))}
    </div>
  );
}

export function EventSketch({ name }: { name: string }) {
  const petals = /meh[e]?ndi|haldi|pithi|flower|turmeric|henna|alpana|হলুদ/i.test(name);
  const party = /sangeet|music|baraat|dance|garba|concert|qawwali|party|cocktail/i.test(name);
  const dinner =
    /supper|dinner|lunch|reception|walima|feast|brunch|breakfast|sadya|বৌভাত|kahwa|wazwan/i.test(
      name,
    );
  return (
    <svg
      aria-hidden
      className={css.etching}
      viewBox="-28 -28 56 56"
      stroke="currentColor"
      strokeWidth="1.2"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {petals ? (
        <>
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i} transform={"rotate(" + i * 36 + ")"}>
              <path d="M0-6Q-11-15 0-23Q11-15 0-6ZM0-9Q-5-14 0-18Q5-14 0-9Z" />
              <circle r=".9" cy="-24" fill="currentColor" />
            </g>
          ))}
          <circle r="5" />
          <circle r="2" />
        </>
      ) : party ? (
        <g transform="rotate(-22)">
          <ellipse cx="14" rx="7" ry="15" />
          <ellipse cx="14" rx="5" ry="12" />
          <path d="M14-15H-15C-25-11-25 11-15 15H14M7-14L-1 12L-7-13L-14 13L-19-12M-20-6Q-6-24 9-19M-17 8L-24 13M-20 4L-25 3" />
          <path strokeWidth="2.5" d="M17-2L27-13M-16-13L-19-25" />
        </g>
      ) : dinner ? (
        <>
          <path d="M-23 8H23L19 12H-19ZM-19 7C-17-17 17-17 19 7M-16 4Q-13-5-6-6M-18 17H18M-5-16Q-9-20-6-24M5-16Q1-20 4-24" />
          <circle cy="-14" r="2" />
        </>
      ) : (
        <g>
          <path d="M-21 1H21Q18 13 0 14Q-18 13-21 1ZM-18 5H18M-5 14L-11 19H11L5 14M0-25Q15-8 0-3Q-10-5-5-15L-3-10Q1-16 0-25ZM0-3Q-3-7 1-12Q5-6 0-3ZM-15-4L-22-10M17-4L23-10M-11-10L-14-18M11-10L14-18" />
          <path d="M-13 6Q-10 13-7 6Q-3 15 0 6Q3 15 7 6Q11 13 13 6" />
        </g>
      )}
    </svg>
  );
}
