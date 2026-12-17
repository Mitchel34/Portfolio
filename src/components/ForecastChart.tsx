"use client";

import { ArrowRight, ChevronDown, MapPin, Waves } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { facts } from "@/lib/facts";
import { forecast, forecastResult, gauges, methods, type Gauge, type Method } from "@/lib/forecast";

const region = { Jefferson: "NC", Galax: "VA", "Sugar Grove": "NC" };
const ceiling = { Jefferson: 4, Galax: 16, "Sugar Grove": 2 };
const leads = [1, 6, 12, 18];

function series(values: readonly number[], max: number) {
  return values.map((v, i) =>
    (i ? "L" : "M") + (i * 400 / 17).toFixed(2) + " " + (132 * (1 - v / max)).toFixed(2)
  ).join(" ");
}

/** The plot, its readout and the accessible table use the same pinned observations. */
export function ForecastChart({ compact = false }: { compact?: boolean }) {
  const id = useId();
  const [gauge, setGauge] = useState<Gauge>("Jefferson");
  const [method, setMethod] = useState<Method>("LSTM");
  const [hour, setHour] = useState(18);
  const [hover, setHover] = useState<number | null>(null);
  const at = hover ?? hour;
  const max = ceiling[gauge];
  const input = forecast[gauge];
  const curve = series(input[method], max);
  const { baseline, corrected, direction, change } = forecastResult(gauge, method, at);
  const selected = forecastResult(gauge, method, hour);
  const x = (at - 1) * 100 / 17;
  const valueText = (n: number) => n.toFixed(3);
  const gaugeControl = (
    <label className="chart-select">
      <MapPin size={15} aria-hidden="true" />
      <span>{gauge}, {region[gauge]}</span>
      <select aria-label="River gauge" value={gauge} onChange={e => setGauge(e.target.value as Gauge)}>
        {gauges.map(site => <option value={site} key={site}>{site}, {region[site]}</option>)}
      </select>
      <ChevronDown size={14} aria-hidden="true" />
    </label>
  );

  return (
    <figure className={"forecast-chart" + (compact ? " chart-compact" : "")} aria-label="HYDRA streamflow forecast error">
      <div className="chart-header">
        {compact ? <Link href="/projects/hydra-temporal" className="study-mark">
          <Waves size={23} strokeWidth={2.4} aria-hidden="true" /> HYDRA
        </Link> : <h3>Forecast comparison</h3>}
        {gaugeControl}
      </div>
      <div className="chart-summary">
        <strong data-change={direction}>{change}</strong>
        <span>{direction} error at {at}&nbsp;{at === 1 ? "hour" : "hours"}<br />vs. National Water Model</span>
      </div>
      <div className="chart-series">
        <span>Mean absolute error (m³/s)</span>
        <span className="plot-label dashed" title="National Water Model">NWM</span>
        {compact ? <span className="plot-label" title="Long short-term memory correction">{method}</span> :
          <label className="chart-select plot-label">
            {method}
            <select aria-label="Correction model" value={method} onChange={e => setMethod(e.target.value as Method)}>
              {methods.map(m => <option key={m}>{m}</option>)}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
        }
      </div>

      <div className="chart-area">
        <div className="chart-plot" aria-hidden="true">
          {[0, 1, 2, 3, 4].map(i => (
            <span key={i} className="chart-rule" style={{ top: i * 25 + "%" }}><span>{max * (1 - i / 4)}</span></span>
          ))}
          <svg width="100%" height="100%" viewBox="0 0 400 132" preserveAspectRatio="none" fill="none">
            <defs>
              <linearGradient id={id + "-wash"} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="var(--chart-line)" stopOpacity=".26" />
                <stop offset="1" stopColor="var(--chart-line)" stopOpacity=".018" />
              </linearGradient>
            </defs>
            <path d={curve + "L400 132H0Z"} fill={"url(#" + id + "-wash)"} />
            <path d={series(input.NWM, max)} stroke="var(--chart-baseline)" strokeWidth="2.2" strokeLinecap="round"
              strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
            <path d={curve} stroke="var(--chart-line)" strokeWidth="2.8" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {leads.map(t => <span className="chart-tick" key={t} style={{ left: (t - 1) * 100 / 17 + "%" }}>{t}h</span>)}
          <span className="chart-indicator" style={{ left: x + "%" }}>
            <span className="chart-dot dot-baseline" style={{ bottom: 100 * baseline / max + "%" }} />
            <span className="chart-dot" style={{ bottom: 100 * corrected / max + "%" }} />
          </span>
          <span className="chart-tooltip" style={x > 50 ? { right: 105 - x + "%" } : { left: x + 5 + "%" }}>
            {at}h · m³/s<br />NWM {valueText(baseline)}<br/>{method} {valueText(corrected)}
          </span>
        </div>
        <input aria-label="Forecast lead in hours" className="chart-hour" type="range" min="1" max="18" step="1"
          value={hour} aria-valuetext={hour + (hour === 1 ? " hour" : " hours") + ", National Water Model " + valueText(selected.baseline) + ", " + method + " " + valueText(selected.corrected) + " cubic meters per second, " + selected.change + " " + selected.direction + " error"}
          onChange={e => { setHover(null); setHour(Number(e.currentTarget.value)); }}
          onPointerMove={e => {
            if (e.pointerType !== "mouse" || e.buttons) return;
            const rect = e.currentTarget.getBoundingClientRect();
            setHover(Math.max(1, Math.min(18, 1 + Math.round((e.clientX - rect.left) * 17 / rect.width))));
          }}
          onPointerLeave={() => setHover(null)} onBlur={() => setHover(null)} onKeyDown={() => setHover(null)}
        />
      </div>
      <figcaption className="plot-caption">
        {compact ? (
          <>
            <span>AGU26 · Retrospective study</span>
            <Link href="/projects/hydra-temporal">Explore the study <ArrowRight size={16} aria-hidden="true" /></Link>
          </>
        ) : (
          <>
            <span>Forecast lead in hours · {facts.hydra.period}</span>
            <a href={facts.hydra.scores}>Source data <ArrowRight size={16} aria-hidden="true" /></a>
          </>
        )}
      </figcaption>
      {!compact &&
        <details className="chart-table">
          <summary>Read all 18 forecast hours as a table</summary>
          <table>
            <caption>Mean absolute error at {gauge} in m³/s. Smaller values indicate less error.</caption>
            <thead><tr><th scope="col"><abbr title="Forecast hour">h</abbr></th><th scope="col">NWM</th><th scope="col">{method}</th><th scope="col">Change</th></tr></thead>
            <tbody>{input.NWM.map((nwm, i) => {
              const result = forecastResult(gauge, method, i + 1);
              return <tr key={i}><th scope="row">{i + 1}</th><td>{nwm.toFixed(3)}</td><td>{result.corrected.toFixed(3)}</td>
                <td>{result.change} {result.direction}</td></tr>;
            })}</tbody>
          </table>
        </details>
      }
    </figure>
  );
}
