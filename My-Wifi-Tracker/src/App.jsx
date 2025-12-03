import { useEffect, useState } from "react";
import "./App.css";

// ---------- Demo fallback data ----------
const demoData = {
  location: "oatfront",
  top3: [
    ["oatfront", 0.62],
    ["messdh", 0.13333333333333333],
    ["p1407", 0.13333333333333333]
  ],
  probs: {
    messdh: 0.13333333333333333,
    mini118: 0.03,
    mini122: 0.04,
    oatfront: 0.62,
    oatfront1: 0,
    p1405: 0.043333333333333335,
    p1407: 0.13333333333333333
  }
};

const REFRESH_MS = 3000;

export default function App() {
  const [apiUrl, setApiUrl] = useState("https://your-render-api-url/endpoint");
  const [useLive, setUseLive] = useState(false);
  const [data, setData] = useState(demoData);
  const [status, setStatus] = useState("Using demo data");
  const [ok, setOk] = useState(true);
  const [refreshCount, setRefreshCount] = useState(0);

  function formatPct(v) {
    return (v * 100).toFixed(2) + "%";
  }

  async function fetchWithTimeout(resource, timeout = 2500) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(resource, { signal: controller.signal });
      clearTimeout(id);
      return response;
    } catch (err) {
      clearTimeout(id);
      throw err;
    }
  }

  async function getData() {
    setRefreshCount((c) => c + 1);

    if (useLive) {
      try {
        const res = await fetchWithTimeout(apiUrl, 2500);
        if (!res.ok) throw new Error("HTTP " + res.status);
        const json = await res.json();
        setStatus("Live API OK");
        setOk(true);
        return json;
      } catch (err) {
        console.warn("Live API failed:", err);
        setStatus("Live API failed — using demo");
        setOk(false);
        return demoData;
      }
    } else {
      setStatus("Using demo data");
      setOk(true);
      return demoData;
    }
  }

  useEffect(() => {
    // initial load
    getData().then(setData);

    const id = setInterval(() => {
      getData().then(setData);
    }, REFRESH_MS);

    return () => clearInterval(id);
  }, [useLive, apiUrl]);

  const predictedProb =
    data.probs[data.location] ||
    (data.top3[0] ? data.top3[0][1] : 0);

  return (
    <div className="wrap">
      <header>
        <div>
          <h1>Tag Location Tracker</h1>
          <p className="lead">
            Shows predicted location, top 3 candidates, and full probabilities.
          </p>
        </div>
        <div className="muted">
          Auto-refresh every 3 seconds — demo fallback enabled
        </div>
      </header>

      <main className="main">
        <section className="card predicted">
          <div className="loc">
            <div className="title">Predicted Location</div>
            <div className="value">{data.location}</div>
          </div>

          <div className="stats">
            <div className="item">
              <div className="small">Confidence</div>
              <div style={{ fontWeight: 700 }}>{formatPct(predictedProb)}</div>
            </div>

            <div className="item">
              <div className="small">Last Updated</div>
              <div className="small">{new Date().toLocaleString()}</div>
            </div>
          </div>
        </section>

        <section className="card">
          <h2 className="section-title">Top 3 Predictions</h2>

          <ul className="top3-list">
            {data.top3.map(([name, prob], idx) => (
              <li key={idx} className="top3-item">
                <div className="top3-left">
                  <div className="top3-name">{name}</div>
                  <div className="top3-bar">
                    <div
                      className="top3-fill"
                      style={{ width: Math.max(4, prob * 100) + "%" }}
                    ></div>
                  </div>
                </div>

                <div className="top3-pct">{formatPct(prob)}</div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2 className="section-title">All Probabilities</h2>

          <div style={{ overflowX: "auto" }}>
            <table className="prob-table">
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Probability</th>
                </tr>
              </thead>

              <tbody>
                {Object.entries(data.probs)
                  .sort((a, b) => b[1] - a[1])
                  .map(([loc, p]) => (
                    <tr key={loc}>
                      <td>{loc}</td>
                      <td className="prob-strong">{formatPct(p)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <aside className="right">
        <div className="card">
          <div className="controls">
            <button
              className="btn"
              onClick={() => setUseLive(true)}
              disabled={useLive}
            >
              Use Live API
            </button>

            <button
              className="btn secondary"
              onClick={() => setUseLive(false)}
              disabled={!useLive}
            >
              Use Demo Data
            </button>
          </div>

          <div style={{ marginTop: "12px" }}>
            <div className="small">API URL</div>
            <input
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              className="input"
            />
          </div>

          <div className="status-row">
            <div>
              <div className="small">Status</div>
              <div className="status">
                <div className={`dot ${ok ? "ok" : "fail"}`}></div>
                <div className="muted">{status}</div>
              </div>
            </div>

            <div>
              <div className="small">Refresh</div>
              <div style={{ fontWeight: 700 }}>{refreshCount}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="small">Instructions</div>
          <ol className="inst">
            <li>Enter your Render API endpoint.</li>
            <li>Click "Use Live API".</li>
            <li>If API fails, demo data is used automatically.</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}
