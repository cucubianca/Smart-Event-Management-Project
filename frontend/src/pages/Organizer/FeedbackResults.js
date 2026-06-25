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
      const msg = err.response?.data;
      alert(msg || "Unable to load feedback results.");
      navigate("/organizer/manage-events");
      return;
    } finally {
      setLoading(false);
    }
  }

  load();
}, [id, navigate]);


 if (loading) return <p>Loading...</p>;
if (!results) return null; // prevents white flash

  return (
    <div className="organizer-page">
      <h1>Feedback Results</h1>

      {results.questions.map((q) => (
      <div key={q.questionId} className="organizer-card">
        <h3>{q.text}</h3>

       
        {q.type === "text" && (
          q.textAnswers.length > 0 ? (
            q.textAnswers.map((a, i) => <p key={i}>• {a}</p>)
          ) : (
            <p>No answers yet.</p>
          )
        )}

   
        {q.type === "multiple" && (
          <>
            <Pie
              data={{
                labels: Object.keys(q.optionCounts),
                datasets: [
                  {
                    data: Object.values(q.optionCounts),
                    backgroundColor: [
                      "#234c8d",
                      "#115229",
                      "#914814",
                      "#8c2020",
                      "#592689"
                    ]
                  }
                ]
              }}
              style={{ maxHeight: "300px" }}
            />

            <div style={{ marginTop: "10px" }}>
              {Object.entries(q.optionCounts).map(([opt, count]) => (
                <p key={opt}>{opt}: {count}</p>
              ))}
            </div>
          </>
        )}

    
        {q.type === "rating" && (
          <>
            <Bar
              data={{
                labels: ["1", "2", "3", "4", "5"],
                datasets: [
                  {
                    label: "Responses",
                    data: [
                      (q.ratingCounts?.["1"] ?? 0),
                      (q.ratingCounts?.["2"] ?? 0),
                      (q.ratingCounts?.["3"] ?? 0),
                      (q.ratingCounts?.["4"] ?? 0),
                      (q.ratingCounts?.["5"] ?? 0)
                    ],
                    backgroundColor: "#16376e",
                    barThickness: 20,        // fixed width
                    maxBarThickness: 20,     // prevents auto-expansion
                    categoryPercentage: 0.5, // spacing between bars
                    barPercentage: 0.5       // bar width inside category
                          }
                ]
              }}
              options={{
                scales: {
                  y: { beginAtZero: true }
                }
              }}
              style={{ maxHeight: "300px" }}
            />

            <p style={{ marginTop: "10px" }}>
              Average rating: <strong>{q.averageRating?.toFixed(2) || "0.00"}</strong>
            </p>
          </>
        )}

      </div>
    ))}

    </div>
  );
}
