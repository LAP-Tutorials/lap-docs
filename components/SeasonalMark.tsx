// Fixed markup keeps the regular layout stable. The shared theme controller
// reveals only the active mark; none of these icons carries a label or action.
export default function SeasonalMark({ className }: { className: string }) {
  return (
    <svg
      className={["lap-seasonal-mark", className].join(" ")}
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <g data-season-mark="christmas" fill="currentColor">
        <path d="M10 4.5 6.5 9h1.2L5 12.7h4V16h2v-3.3h4L12.3 9h1.2z" />
        <path d="m15.6 3.8.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45-1.45-.55 1.45-.55z" fill="#ffd483" />
      </g>
      <g data-season-mark="new-year" stroke="currentColor" strokeWidth="1.5">
        <path d="M8.1 4.3 9.5 8l3.7 1.4-3.7 1.4-1.4 3.7-1.4-3.7L3 9.4 6.7 8zM15.3 10.9v5.2m-2.6-2.6h5.2M14.8 4.6v3m-1.5-1.5h3" />
      </g>
      <g data-season-mark="ghana-independence">
        <path fill="#e97477" d="M3 5h14v3.3H3z" />
        <path fill="#ffd27a" d="M3 8.3h14v3.4H3z" />
        <path fill="#75c9a4" d="M3 11.7h14V15H3z" />
        <path fill="#17141d" d="m10 7.3.7 1.9h2.1l-1.7 1.2.7 2-1.8-1.2-1.8 1.2.7-2-1.7-1.2h2.1z" />
      </g>
      <g data-season-mark="easter" stroke="currentColor" strokeWidth="1.5">
        <path d="M15.8 12.3a5.8 5.8 0 0 1-11.6 0C4.2 8.9 7.2 4 10 4s5.8 4.9 5.8 8.3Z" />
        <path d="m4.5 10.7 2.8 2 2.7-1.8 2.7 1.8 2.8-2" />
      </g>
    </svg>
  );
}
