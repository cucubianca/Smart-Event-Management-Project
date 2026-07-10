import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);
const PALETTE = [
  "rgba(99,  179, 237, 0.85)",   // blue
  "rgba(154, 117, 237, 0.85)",   // violet
  "rgba( 72, 209, 164, 0.85)",   // turcoaz
  "rgba(245, 158,  11, 0.85)",   // orange
  "rgba(236,  72,  66, 0.85)",   // red
];

const PALETTE_BORDER = [
  "rgba(99,  179, 237, 1)",
  "rgba(154, 117, 237, 1)",
  "rgba( 72, 209, 164, 1)",
  "rgba(245, 158,  11, 1)",
  "rgba(236,  72,  66, 1)",
];

const chartTextColor = "#c7d2fe";
const gridColor = "rgba(255,255,255,0.08)";

const baseLegend = {
  labels: {
    color: chartTextColor,
    font: { family: "Inter", size: 13 },
    padding: 16,
    usePointStyle: true,
    pointStyleWidth: 10,
  },
};

const baseTooltip = {
  backgroundColor: "rgba(15,15,40,0.92)",
  titleColor: "#f3f4f6",
  bodyColor: "#c7d2fe",
  borderColor: "rgba(255,255,255,0.15)",
  borderWidth: 1,
  padding: 12,
  cornerRadius: 8,
};

function TextAnswers({ answers }) {
  if (!answers.length) return <p style={styles.emptyNote}>No answers submitted yet.</p>;
  return (
    <ul style={styles.textList}>
      {answers.map((a, i) => (
        <li key={i} style={styles.textItem}>
          <span style={styles.bullet}>›</span> {a}
        </li>
      ))}
    </ul>
  );
}

function MultipleChart({ optionCounts }) {
  const labels = Object.keys(optionCounts);
  const values = Object.values(optionCounts);
  const total  = values.reduce((s, v) => s + v, 0);

return (
    <>
      <div style={styles.chartWrap}>
        <Pie
          data={{
            labels,
            datasets: [{
              data: values,
              backgroundColor:  PALETTE.slice(0, labels.length),
              borderColor:      PALETTE_BORDER.slice(0, labels.length),
              borderWidth: 2,
              hoverOffset: 8,
            }],
          }}
          options={{
            plugins: {
              legend: baseLegend,
              tooltip: {
                ...baseTooltip,
                callbacks: {
                  label: (ctx) => {
                    const pct = total ? ((ctx.parsed / total) * 100).toFixed(1) : 0;
                    return `  ${ctx.label}: ${ctx.parsed} (${pct}%)`;
                  },
                },
              },
            },
          }}
        />
      </div>

      <div style={styles.countGrid}>
        {labels.map((label, i) => (
          <div key={label} style={styles.countRow}>
            <span style={{ ...styles.dot, background: PALETTE[i % PALETTE.length] }} />
            <span style={styles.countLabel}>{label}</span>
            <span style={styles.countValue}>{optionCounts[label]}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function RatingChart({ ratingCounts, averageRating }) {
  const labels = ["1", "2", "3", "4", "5"];
  const values = labels.map(l => ratingCounts?.[l] ?? 0);

  const barColors = labels.map((_, i) => {
    // gradient 
    const stops = [
      "rgba(236, 72, 66, 0.8)",
      "rgba(245,158, 11, 0.8)",
      "rgba(245,200, 11, 0.8)",
      "rgba( 72,209,164, 0.8)",
      "rgba( 99,179,237, 0.8)",
    ];
    return stops[i];
  });

  return (
    <>
      <div style={styles.chartWrap}>
        <Bar
          data={{
            labels,
            datasets: [{
              label: "Responses",
              data: values,
              backgroundColor: barColors,
              borderColor:     barColors.map(c => c.replace("0.8", "1")),
              borderWidth: 2,
              borderRadius: 6,
              borderSkipped: false,
            }],
          }}
          options={{
            plugins: {
              legend: { display: false },
              tooltip: {
                ...baseTooltip,
                callbacks: {
                  title: (items) => `Rating: ${items[0].label} ★`,
                  label:  (ctx)  => `  Responses: ${ctx.parsed.y}`,
                },
              },
            },
            scales: {
              x: {
                ticks: { color: chartTextColor, font: { family: "Inter", size: 13 } },
                grid:  { color: gridColor },
                border:{ color: gridColor },
              },
              y: {
                beginAtZero: true,
                ticks: {
                  color: chartTextColor,
                  font: { family: "Inter", size: 13 },
                  stepSize: 1,
                  precision: 0,
                },
                grid:  { color: gridColor },
                border:{ color: gridColor },
              },
            },
          }}
        />
      </div>

      <div style={styles.avgBadge}>
        <span style={styles.avgLabel}>Average rating</span>
        <span style={styles.avgValue}>
          {averageRating?.toFixed(2) ?? "0.00"}
        </span>
      </div>
    </>
  );
}

function SentimentChart({ positivePercent, negativePercent, positiveCount, negativeCount, answers }) {
  return (
    <>
      <div style={styles.chartWrap}>
        <Pie
          data={{
            labels: [`Positive (${positiveCount})`, `Negative (${negativeCount})`],
            datasets: [{
              data: [positivePercent, negativePercent],
              backgroundColor: ["rgba(72,209,164,0.85)", "rgba(236,72,66,0.85)"],
              borderColor:     ["rgba(72,209,164,1)",    "rgba(236,72,66,1)"],
              borderWidth: 2,
              hoverOffset: 8,
            }]
          }}
          options={{
            plugins: {
              legend: baseLegend,
              tooltip: {
                ...baseTooltip,
                callbacks: {
                  label: (ctx) => `  ${ctx.label}: ${ctx.parsed.toFixed(1)}%`
                }
              }
            }
          }}
        />
      </div>

      <div style={styles.textList}>
        {answers.map((a, i) => (
          <div key={i} style={{
            ...styles.textItem,
            borderLeft: `3px solid ${a.isPositive ? "rgba(72,209,164,0.7)" : "rgba(236,72,66,0.7)"}`,
          }}>
            <span style={{ color: a.isPositive ? "#4dd1a1" : "#ef4444", flexShrink: 0, fontWeight: 700 }}>
              {a.isPositive ? "+" : "−"}
            </span>
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 14, color: "#e5e7f5" }}>{a.text}</span>
              <span style={{ fontSize: 11, color: "rgba(199,210,254,0.5)", marginLeft: 8 }}>
                {a.confidence}% confidence
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default function FeedbackResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  async function load() {
    try {
      const res = await api.get(`/feedback/${id}/feedback/results`);
      setResults(res.data);
    } catch (err) {
      alert("Unable to load feedback results.");
      navigate("/organizer/manage-events");
      return;
    } finally {
      setLoading(false);
    }
  }
  load();
}, [id, navigate]);


if (loading) return(     
<div className="organizer-page" style={styles.centered}>
      <div style={styles.spinner} />
      <p style={{ color: chartTextColor, marginTop: 16 }}>Loading results…</p>
    </div>
  );
if (!results) return null; 
 const typeLabel = { text: "Open answer", multiple: "Multiple choice", rating: "Rating" };
 return (
    <div className="organizer-page">
      <h1>Feedback Results</h1>

      {results.questions.map((q, idx) => ( 
        <div key={q.questionId} className="organizer-card" style={styles.card}>

          <div style={styles.cardHeader}>
            <span style={styles.qIndex}>Q{idx + 1}</span>
            <span style={styles.typePill}>{typeLabel[q.type] ?? q.type}</span>
          </div>

          <h3 style={styles.qText}>{q.text}</h3>
          <div style={styles.divider} />

          {q.type === "text"     && <TextAnswers   answers={q.textAnswers}                          />}
          {q.type === "multiple" && <MultipleChart  optionCounts={q.optionCounts}                   />}
          {q.type === "rating"   && <RatingChart    ratingCounts={q.ratingCounts} averageRating={q.averageRating} />}
          {q.type === "sentiment" && (
            <SentimentChart
              positivePercent={q.positivePercent}
              negativePercent={q.negativePercent}
              positiveCount={q.positiveCount}
              negativeCount={q.negativeCount}
              answers={q.sentimentAnswers ?? []}
            />
          )}
        </div>
      ))}
    </div>
  );
}

const styles = {
  centered: {
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center", minHeight: "60vh",
  },
  spinner: {
    width: 40, height: 40,
    border: "3px solid rgba(255,255,255,0.12)",
    borderTop: "3px solid #c7d2fe",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  card: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  qIndex: {
    fontSize: 13,
    fontWeight: 700,
    color: "#6b7fff",
    background: "rgba(107,127,255,0.12)",
    padding: "3px 10px",
    borderRadius: 20,
    letterSpacing: 1,
    marginLeft:10,
    marginTop:10
  },
  typePill: {
    fontSize: 12,
    fontWeight: 600,
    color: "#a5b4fc",
    background: "rgba(165,180,252,0.10)",
    border: "1px solid rgba(165,180,252,0.25)",
    padding: "3px 10px",
    borderRadius: 20,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginLeft:10,
    marginTop:10
  },
  qText: {
    margin: 0,
    fontSize: 17,
    fontWeight: 600,
    color: "#f3f4f6",
    lineHeight: 1.4,
    margin:10
  },
  divider: {
    height: 1,
    background: "rgba(255,255,255,0.08)",
    borderRadius: 1,
    margin: "4px 0 8px",
  },
  chartWrap: {
    maxHeight: 320,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  countGrid: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    marginTop: 14,
    padding: "12px 16px",
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.10)",
    borderRadius: 10,
  },
  countRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  dot: {
    width: 10, height: 10,
    borderRadius: "50%",
    flexShrink: 0,
  },
  countLabel: {
    flex: 1,
    fontSize: 14,
    color: "#c7d2fe",
  },
  countValue: {
    fontSize: 14,
    fontWeight: 700,
    color: "#f3f4f6",
  },
  avgBadge: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    padding: "12px 20px",
    background: "rgba(99,179,237,0.08)",
    border: "1px solid rgba(99,179,237,0.25)",
    borderRadius: 10,
  },
  avgLabel: {
    fontSize: 14,
    color: "#93c5fd",
    fontWeight: 500,
  },
  avgValue: {
    fontSize: 22,
    fontWeight: 700,
    color: "#f3f4f6",
  },
  emptyNote: {
    color: "rgba(255,255,255,0.35)",
    fontStyle: "italic",
    fontSize: 14,
    margin: 0,
  },
  textList: {
    listStyle: "none",
    padding: 0,
    margin: 0,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  textItem: {
    fontSize: 14,
    color: "#e5e7f5",
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 8,
    padding: "10px 14px",
    display: "flex",
    gap: 8,
    alignItems: "flex-start",
    lineHeight: 1.5,
  },
  bullet: {
    color: "#6b7fff",
    fontWeight: 700,
    fontSize: 16,
    flexShrink: 0,
    marginTop: 1,
  },
};