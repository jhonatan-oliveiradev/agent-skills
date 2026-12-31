/* Blueprint plates for the pack specimens. Pure drawings: state comes in, no behavior lives here. */

const round = (value: number) => Math.round(value * 100) / 100;

/* ---- Frontend: exploded axonometric of one button ---- */
const plane = "matrix(1.42 .5 -1.42 .5 330 0)";
const gridLines = [
  ...Array.from({ length: 33 }, (_, i) => `M${-128 + i * 8}-56V56`),
  ...Array.from({ length: 15 }, (_, i) => `M-128 ${-56 + i * 8}H128`),
].join("");
const corners = [[-110, -32], [110, -32], [110, 32], [-110, 32]].map(([x, y]) => [330 + 1.42 * (x! - y!), .5 * (x! + y!)]);

export function ButtonPlate({ state, action, notes }: Readonly<{ state: number; action: string; notes: readonly string[] }>) {
  const levels = [392, 318, state === 1 ? 236 : 256, 182, state === 0 ? 112 : 104];
  return (
    <svg className="pack-plate pack-plate--button" data-state={state} viewBox="0 0 720 470" fill="none" aria-hidden="true">
      <g className="pack-plate__faint">
        {corners.map(([x, y]) => <path key={`${x}${y}`} d={`M${round(x!)} ${round(levels[4]! + y!)}V${round(levels[0]! + y!)}`} strokeDasharray="2 5" />)}
      </g>
      <g className="pack-plate__level" style={{ transform: `translateY(${levels[0]}px)` }}>
        <g transform={plane}><path className="pack-plate__grid" d={gridLines} /><path className="pack-plate__line" d="M-128-56H128V56H-128Z" /></g>
      </g>
      <g className="pack-plate__level" style={{ transform: `translateY(${levels[1]}px)` }}>
        <g transform={plane}><path className="pack-plate__veil" d="M-110-32H110V32H-110Z" /><path className="pack-plate__line" strokeDasharray="6 5" d="M-110-32H110V32H-110Z" /><path className="pack-plate__line" d="M-6 0H6M0-6V6" /></g>
      </g>
      <g className="pack-plate__level pack-plate__ring" style={{ transform: `translateY(${levels[2]}px)` }}>
        <g transform={plane}><path className="pack-plate__band" fillRule="evenodd" d="M-122-44H122V44H-122ZM-115-37V37H115V-37Z" /></g>
      </g>
      <g className="pack-plate__level pack-plate__surface" style={{ transform: `translateY(${levels[3]}px)` }}>
        <g transform={`translate(0 16) ${plane}`}><path className="pack-plate__side" d="M-110-32H110V32H-110Z" /></g>
        <path className="pack-plate__side" d={`M${corners[3]!.map(round).join(" ")}v16L${round(corners[2]![0]!)} ${round(corners[2]![1]! + 16)}v-16ZM${corners[1]!.map(round).join(" ")}v16L${round(corners[2]![0]!)} ${round(corners[2]![1]! + 16)}v-16Z`} />
        <g transform={plane}><path className="pack-plate__top" d="M-110-32H110V32H-110Z" /></g>
      </g>
      <g className="pack-plate__level" style={{ transform: `translateY(${levels[4]}px)` }}>
        <g transform={plane}>
          <path className="pack-plate__faint" d="M-110-32H110V32H-110Z" />
          {state === 2
            ? <g className="pack-plate__arc"><circle r="15" /><path d="M0-15A15 15 0 0 1 15 0" /></g>
            : <text className="pack-plate__word" textAnchor="middle" y="10">{action}</text>}
        </g>
      </g>
      <g className="pack-plate__notes">
        {notes.map((note, i) => {
          const y = levels[4 - i]!;
          const active = (state === 1 && i === 2) || (state === 2 && i === 0);
          return <g key={note} data-active={active} className="pack-plate__level" style={{ transform: `translateY(${y + 39}px)` }}>
            <path d={`M${i === 4 ? 592 : 533} 0H700`} /><circle cx={i === 4 ? 592 : 533} r="2.5" /><text x="700" y="-9" textAnchor="end">{note}</text>
          </g>;
        })}
      </g>
    </svg>
  );
}

/* ---- Motion: equal time below, eased position above ---- */
const exposures = 28;
const ease = (t: number) => 3 * t ** 2 - 2 * t ** 3;
const place = (t: number) => {
  const e = ease(t);
  return { x: round(56 + 608 * e), y: round(206 - 138 * Math.sin(Math.PI * (.12 + .76 * e))), tilt: round(4 + 26 * Math.abs(Math.cos(Math.PI * 2.5 * e))) };
};
const frames = Array.from({ length: exposures + 1 }, (_, i) => ({ t: i / exposures, base: round(56 + 608 * i / exposures), ...place(i / exposures) }));

export function ExposurePlate({ progress }: Readonly<{ progress: number }>) {
  const now = place(progress);
  const base = round(56 + 608 * progress);
  return (
    <svg className="pack-plate pack-plate--motion" viewBox="0 0 720 400" fill="none" aria-hidden="true">
      <path className="pack-plate__faint" d={`M${frames.map(({ x, y }) => `${x} ${y}`).join("L")}`} />
      {frames.map((frame) => (
        <g key={frame.t} className="pack-plate__exposure" data-past={frame.t <= progress}>
          <path d={`M${frame.x} ${frame.y}V214L${frame.base} 356v${frame.t * exposures % 7 === 0 ? 16 : 8}`} />
          <ellipse cx={frame.x} cy={frame.y} rx={frame.tilt} ry="30" />
          <ellipse cx={frame.x} cy={frame.y} rx={round(frame.tilt * .34)} ry="10" />
        </g>
      ))}
      <path className="pack-plate__line" d="M40 356H680M40 214H680" />
      <path className="pack-plate__now" d={`M${now.x} ${now.y}V214L${base} 356v24`} />
      <ellipse className="pack-plate__disc" cx={now.x} cy={now.y} rx={now.tilt} ry="30" />
      <ellipse className="pack-plate__disc-core" cx={now.x} cy={now.y} rx={round(now.tilt * .34)} ry="10" />
      <circle className="pack-plate__dot" cx={base} cy="356" r="5" />
    </svg>
  );
}

/* ---- Security: plan of a peripteral temple, the resource in the cella ---- */
const step = 34;
const columns = Array.from({ length: 15 }, (_, i) => i).flatMap((i) => Array.from({ length: 8 }, (_, j) => j)
  .filter((j) => i === 0 || i === 14 || j === 0 || j === 7)
  .map((j) => [184 + i * step, 101 + j * step] as const));

export function TemplePlate({ allowed, notes }: Readonly<{ allowed: boolean; notes: readonly string[] }>) {
  return (
    <svg className="pack-plate pack-plate--temple" data-allowed={allowed} viewBox="0 0 720 440" fill="none" aria-hidden="true">
      <defs><pattern id="temple-wall" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" /></pattern></defs>
      <path className="pack-plate__faint" d="M0 220H720M422 20V420" strokeDasharray="14 5 2 5" />
      <path className="pack-plate__line" d="M144 61H700V379H144ZM152 69H692V371H152ZM160 77H684V363H160Z" />
      {columns.map(([x, y]) => <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}><path className="pack-plate__faint" d="M-12-12H12V12H-12Z" /><circle className="pack-plate__column" r="9" /><circle className="pack-plate__line" r="5.5" /></g>)}
      <path className="pack-plate__wall" d="M236 142H610V298H236V286H288V244H300V286H598V154H300V196H288V154H236Z" />
      <path className="pack-plate__faint" d="M248 154V286M560 154V286" strokeDasharray="4 4" />
      {[[330, 176], [376, 176], [422, 176], [468, 176], [330, 264], [376, 264], [422, 264], [468, 264]].map(([x, y]) => <circle key={`${x}${y}`} className="pack-plate__line" cx={x} cy={y} r="5" />)}
      <g className="pack-plate__record"><path d="M508 196H538L548 206V244H508Z" /><path d="M538 196V206H548M516 215H540M516 223H540M516 231H532" /></g>
      <path className="pack-plate__faint" d="M294 196A24 24 0 0 1 318 220M294 244A24 24 0 0 0 318 220" transform="translate(0 0)" />
      <g className="pack-plate__door pack-plate__door--a"><path d="M294 196V219" /></g>
      <g className="pack-plate__door pack-plate__door--b"><path d="M294 244V221" /></g>
      <path key={String(allowed)} className="pack-plate__route" pathLength="1" d={allowed ? "M0 220H500" : "M0 220H280"} />
      <circle className="pack-plate__dot" cx={allowed ? 500 : 280} cy="220" r="6" />
      <g className="pack-plate__notes">
        <path d="M294 190V34" /><text x="294" y="24" textAnchor="middle">{notes[1]}</text>
        <path d="M528 190V34" /><text x="528" y="24" textAnchor="middle">{notes[0]}</text>
      </g>
    </svg>
  );
}
