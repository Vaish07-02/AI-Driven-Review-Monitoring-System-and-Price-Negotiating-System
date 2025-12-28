import React, { useState } from "react"; 
import { Pie, Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function DetectPage() {
  const [url, setUrl] = useState("");
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState(null);
  const [expandedReviews, setExpandedReviews] = useState({});
  const [selectedLanguages, setSelectedLanguages] = useState({});
  const [translatedReviews, setTranslatedReviews] = useState({});
  const maxReviews = 50;

  const handleAnalyze = async () => {
    if (!url.trim()) {
      setError("Please enter a valid Amazon product URL.");
      return;
    }

    if (!url.match(/https?:\/\/(www\.)?amazon\./)) {
      setError("Please enter a valid Amazon URL.");
      return;
    }

    setError("");
    setLoading(true);
    setReviews([]);
    setSummary(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, max_reviews: maxReviews }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setReviews(data.reviews || []);
        setSummary(data.summary);
      }
    } catch (err) {
      setError("Failed to connect to backend. Make sure the server is running.");
    } finally {
      setLoading(false);
    }
  };

  const toggleReviewDetails = (index) => {
    setExpandedReviews(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const handleLanguageChange = async (index, language) => {
    setSelectedLanguages(prev => ({ ...prev, [index]: language }));
    
    if (language === "English") {
      setTranslatedReviews(prev => ({ ...prev, [index]: reviews[index].review }));
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          text: reviews[index].review,
          target_language: language
        }),
      });

      const data = await response.json();
      if (data.translated_text) {
        setTranslatedReviews(prev => ({ ...prev, [index]: data.translated_text }));
      }
    } catch (err) {
      console.error("Translation failed:", err);
    }
  };

  // Chart Data - Uses average confidence percentages
  const pieData = summary ? {
    labels: [`Fake Probability (${summary.fake_percent}%)`, `Real Probability (${summary.genuine_percent}%)`],
    datasets: [{
      data: [summary.fake_percent, summary.genuine_percent],
      backgroundColor: ["#f44336", "#4caf50"],
      borderWidth: 2,
      borderColor: "#fff",
    }],
  } : null;

  const sentimentLabels = ["Positive", "Neutral", "Negative"];
  const sentimentData = summary?.sentiment_distribution ? {
    labels: sentimentLabels,
    datasets: [{
      data: sentimentLabels.map(label => summary.sentiment_distribution[label] || 0),
      backgroundColor: ["#4caf50", "#ff9800", "#f44336"],
      borderWidth: 2,
      borderColor: "#fff",
    }],
  } : null;

  const ratingData = summary?.rating_distribution ? {
    labels: Object.keys(summary.rating_distribution).map(r => `${r} ⭐`),
    datasets: [{
      label: "Number of Reviews",
      data: Object.values(summary.rating_distribution),
      backgroundColor: ["#f44336", "#ff9800", "#ffc107", "#8bc34a", "#4caf50"],
    }],
  } : null;

  const confidenceData = summary && reviews.length > 0 ? {
    labels: ['Average Fake Confidence', 'Average Real Confidence'],
    datasets: [{
      label: 'Confidence %',
      data: [
        (reviews.reduce((sum, r) => sum + r.confidence_fake, 0) / reviews.length).toFixed(1),
        (reviews.reduce((sum, r) => sum + r.confidence_real, 0) / reviews.length).toFixed(1)
      ],
      backgroundColor: ["#ff4d4f", "#4caf50"],
    }],
  } : null;

  const getSentimentColor = (sentiment) => {
    switch(sentiment) {
      case "Positive": return "#4caf50";
      case "Negative": return "#f44336";
      default: return "#ff9800";
    }
  };

  const getRatingPatternBadge = (pattern) => {
    if (pattern === "Suspicious") {
      return (
        <span style={{backgroundColor: "#ff9800", color: "white", padding: "2px 8px", borderRadius: "4px", fontSize: "0.85em"}}>
          ⚠️ Suspicious
        </span>
      );
    } else if (pattern === "Normal") {
      return (
        <span style={{backgroundColor: "#4caf50", color: "white", padding: "2px 8px", borderRadius: "4px", fontSize: "0.85em"}}>
          ✓ Normal
        </span>
      );
    }
    return null;
  };

  return (
    <div style={{minHeight: "100vh", background: "#239fb8", padding: "0"}}>
      <div style={{maxWidth: "100%", margin: "0 auto"}}>
        <header style={{textAlign: "center", color: "white", padding: "60px 20px 80px", background: "linear-gradient(to bottom, #239fb8, #1a8a9f)"}}>
          <h1 style={{fontSize: "3rem", marginBottom: "0.5rem", fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center", gap: "15px"}}>
            <span style={{fontSize: "3.5rem"}}>🕵️‍♂️</span> Amazon Fake Review Detector
          </h1>
          <p style={{fontSize: "1.3rem", opacity: 0.95, marginTop: "10px"}}>Analyze Amazon product reviews and detect fake ones using ML.</p>

          <div style={{marginTop: "3rem", display: "flex", gap: "0", justifyContent: "center", maxWidth: "750px", margin: "3rem auto 0", background: "white", borderRadius: "12px", overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.15)"}}>
            <input
              type="text"
              placeholder="https://www.amazon.in/products"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              style={{flex: 1, padding: "18px 24px", fontSize: "1.05rem", border: "none", outline: "none", color: "#333"}}
            />
            <button 
              onClick={handleAnalyze} 
              disabled={loading}
              style={{padding: "18px 40px", fontSize: "1.05rem", backgroundColor: loading ? "#ccc" : "#ff8c42", color: "white", border: "none", cursor: loading ? "not-allowed" : "pointer", fontWeight: "bold", transition: "all 0.3s"}}
            >
              {loading ? "Analyzing..." : "Analyze"}
            </button>
          </div>

          <p style={{marginTop: "20px", fontSize: "0.95rem", opacity: 0.9}}>
            <span style={{marginRight: "8px"}}>💡</span> Tip: Use a product URL with many reviews for best results
          </p>
        </header>

        {error && (
          <div style={{maxWidth: "700px", margin: "40px auto", padding: "30px", background: "white", borderRadius: "16px", boxShadow: "0 8px 24px rgba(0,0,0,0.1)", textAlign: "center"}}>
            <div style={{fontSize: "4rem", marginBottom: "20px"}}>⚠️</div>
            <h2 style={{color: "#f44336", marginBottom: "15px"}}>Could not fetch reviews</h2>
            <p style={{color: "#666", marginBottom: "10px", fontSize: "1.05rem"}}>{error}</p>
          </div>
        )}

        {loading && (
          <div style={{textAlign: "center", color: "white", fontSize: "1.2rem", padding: "60px 20px"}}>
            <div style={{display: "inline-block", width: "60px", height: "60px", border: "6px solid rgba(255,255,255,0.3)", borderTop: "6px solid white", borderRadius: "50%", animation: "spin 1s linear infinite"}}></div>
            <p style={{marginTop: "1.5rem", fontSize: "1.3rem"}}>Analyzing reviews...</p>
          </div>
        )}

        {!loading && summary && (
          <div style={{background: "white", borderRadius: "16px", padding: "2.5rem", boxShadow: "0 10px 30px rgba(0,0,0,0.1)", margin: "40px 20px"}}>
            <h2 style={{fontSize: "2rem", marginBottom: "1.5rem", color: "#1a8a9f", textAlign: "center"}}>📊 Analysis Summary</h2>
            
            <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem"}}>
              <div style={{background: "#f5f5f5", padding: "1rem", borderRadius: "8px", textAlign: "center"}}>
                <h3 style={{fontSize: "0.9rem", color: "#666", marginBottom: "0.5rem"}}>Total Reviews</h3>
                <p style={{fontSize: "2rem", fontWeight: "bold", color: "#333"}}>{summary.total_reviews}</p>
              </div>
              <div style={{background: "#ffebee", padding: "1rem", borderRadius: "8px", textAlign: "center"}}>
                <h3 style={{fontSize: "0.9rem", color: "#666", marginBottom: "0.5rem"}}>Avg Fake Probability</h3>
                <p style={{fontSize: "2rem", fontWeight: "bold", color: "#f44336"}}>{summary.fake_percent}%</p>
              </div>
              <div style={{background: "#e8f5e9", padding: "1rem", borderRadius: "8px", textAlign: "center"}}>
                <h3 style={{fontSize: "0.9rem", color: "#666", marginBottom: "0.5rem"}}>Avg Real Probability</h3>
                <p style={{fontSize: "2rem", fontWeight: "bold", color: "#4caf50"}}>{summary.genuine_percent}%</p>
              </div>
              <div style={{background: "#e3f2fd", padding: "1rem", borderRadius: "8px", textAlign: "center"}}>
                <h3 style={{fontSize: "0.9rem", color: "#666", marginBottom: "0.5rem"}}>Verified Purchases</h3>
                <p style={{fontSize: "2rem", fontWeight: "bold", color: "#2196f3"}}>{summary.verified_percent}%</p>
              </div>
            </div>

            {summary.bursts_detected && (
              <div style={{background: "#fff3e0", border: "2px solid #ff9800", padding: "1rem", borderRadius: "8px", marginBottom: "2rem"}}>
                <h3 style={{color: "#f57c00", marginBottom: "0.5rem"}}>⚠️ Review Burst Detected</h3>
                <p style={{color: "#666"}}>Suspicious activity: Multiple reviews posted on the same day(s). This could indicate a coordinated fake review campaign.</p>
                {summary.burst_details.map((burst, i) => (
                  <div key={i} style={{marginTop: "0.5rem", fontSize: "0.9rem", color: "#666"}}>
                    • {burst.date}: {burst.count} reviews
                  </div>
                ))}
              </div>
            )}

            <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem", marginBottom: "2rem"}}>
              {pieData && (
                <div>
                  <h3 style={{textAlign: "center", marginBottom: "1rem", color: "#333", fontSize: "1.2rem"}}>Fake vs Real Probability</h3>
                  <Pie data={pieData} options={{
                    plugins: {
                      legend: { labels: { font: { size: 14 } } },
                      tooltip: { bodyFont: { size: 14 }, titleFont: { size: 15 } }
                    }
                  }} />
                </div>
              )}
              {sentimentData && (
                <div>
                  <h3 style={{textAlign: "center", marginBottom: "1rem", color: "#333", fontSize: "1.2rem"}}>Sentiment Distribution</h3>
                  <Doughnut data={sentimentData} options={{
                    plugins: {
                      legend: { labels: { font: { size: 14 } } },
                      tooltip: { bodyFont: { size: 14 }, titleFont: { size: 15 } }
                    }
                  }} />
                </div>
              )}
              {confidenceData && (
                <div>
                  <h3 style={{textAlign: "center", marginBottom: "1rem", color: "#333", fontSize: "1.2rem"}}>Average Confidence Score</h3>
                  <Bar data={confidenceData} options={{
                    indexAxis: 'y',
                    scales: {
                      x: { beginAtZero: true, max: 100, ticks: { font: { size: 13 } } },
                      y: { ticks: { font: { size: 13 } } }
                    },
                    plugins: {
                      legend: { labels: { font: { size: 14 } } },
                      tooltip: { bodyFont: { size: 14 }, titleFont: { size: 15 } }
                    }
                  }} />
                </div>
              )}
              {ratingData && (
                <div>
                  <h3 style={{textAlign: "center", marginBottom: "1rem", color: "#333", fontSize: "1.2rem"}}>Rating Distribution</h3>
                  <Bar data={ratingData} options={{
                    scales: {
                      x: { ticks: { font: { size: 13 } } },
                      y: { ticks: { font: { size: 13 } } }
                    },
                    plugins: {
                      legend: { labels: { font: { size: 14 } } },
                      tooltip: { bodyFont: { size: 14 }, titleFont: { size: 15 } }
                    }
                  }} />
                </div>
              )}
            </div>

            <h2 style={{fontSize: "1.8rem", marginTop: "2rem", marginBottom: "1rem", color: "#1a8a9f"}}>📝 Detailed Reviews</h2>
            
            {reviews.map((r, index) => (
              <div
                key={index}
                style={{
                  background: r.prediction === "Fake" ? "#ffebee" : r.prediction === "Suspicious" ? "#fff3e0" : "#e8f5e9",
                  border: `2px solid ${r.prediction === "Fake" ? "#f44336" : r.prediction === "Suspicious" ? "#ff9800" : "#4caf50"}`,
                  padding: "1.5rem",
                  borderRadius: "12px",
                  marginBottom: "1rem",
                }}
              >
                <div style={{display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "1rem"}}>
                  <div>
                    <h3 style={{margin: 0, color: "#333", fontSize: "1.1rem"}}>{r.author}</h3>
                    <div style={{marginTop: "0.5rem", fontSize: "0.9rem", color: "#666"}}>
                      {r.rating && `${"⭐".repeat(Math.floor(r.rating))} (${r.rating})`}
                      {r.verified_purchase && <span style={{marginLeft: "0.5rem", backgroundColor: "#2196f3", color: "white", padding: "2px 8px", borderRadius: "4px", fontSize: "0.8em"}}>✓ Verified Purchase</span>}
                    </div>
                    <div style={{marginTop: "0.25rem", fontSize: "0.85rem", color: "#999"}}>
                      {r.country} • {r.review_date} {r.helpful_count > 0 && `• ${r.helpful_count} helpful`}
                    </div>
                  </div>
                  <div style={{textAlign: "right"}}>
                    <div style={{fontSize: "1.5rem", fontWeight: "bold", 
                                color: r.prediction === "Fake" ? "#f44336" : r.prediction === "Suspicious" ? "#ff9800" : "#4caf50"}}>
                      {r.prediction === "Fake" ? "🚫 FAKE" : r.prediction === "Suspicious" ? "⚠️ SUSPICIOUS" : "✅ REAL"}
                    </div>
                    <div style={{fontSize: "0.85rem", color: "#666", marginTop: "0.25rem"}}>
                      Fake: {r.confidence_fake}% | Real: {r.confidence_real}%
                    </div>
                  </div>
                </div>

                <p style={{margin: "1rem 0", color: "#333", lineHeight: "1.6"}}>
                  {translatedReviews[index] || r.review}
                </p>

                <div style={{display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "1rem", alignItems: "center"}}>
                  <div style={{display: "flex", alignItems: "center", gap: "0.5rem"}}>
                    <span style={{fontWeight: "bold", color: "#666"}}>Sentiment:</span>
                    <span style={{backgroundColor: getSentimentColor(r.sentiment), color: "white", padding: "4px 10px", borderRadius: "4px", fontSize: "0.9em"}}>
                      {r.sentiment} ({r.sentiment_score}%)
                    </span>
                  </div>
                  <div style={{display: "flex", alignItems: "center", gap: "0.5rem"}}>
                    <span style={{fontWeight: "bold", color: "#666"}}>Rating Pattern:</span>
                    {getRatingPatternBadge(r.rating_pattern)}
                  </div>
                  <div style={{display: "flex", alignItems: "center", gap: "0.5rem"}}>
                    <span style={{fontWeight: "bold", color: "#666"}}>Translate:</span>
                    <select 
                      value={selectedLanguages[index] || "English"}
                      onChange={(e) => handleLanguageChange(index, e.target.value)}
                      style={{padding: "6px 10px", borderRadius: "4px", border: "1px solid #ccc", fontSize: "1.1em", cursor: "pointer", fontWeight: "500"}}
                    >
                      <option value="English" style={{fontSize: "1em"}}>English</option>
                      <option value="Hindi" style={{fontSize: "1em"}}>Hindi (हिंदी)</option>
                      <option value="Bengali" style={{fontSize: "1em"}}>Bengali (বাংলা)</option>
                      <option value="Telugu" style={{fontSize: "1em"}}>Telugu (తెలుగు)</option>
                      <option value="Marathi" style={{fontSize: "1em"}}>Marathi (मराठी)</option>
                      <option value="Tamil" style={{fontSize: "1em"}}>Tamil (தமிழ்)</option>
                      <option value="Gujarati" style={{fontSize: "1em"}}>Gujarati (ગુજરાતી)</option>
                      <option value="Kannada" style={{fontSize: "1em"}}>Kannada (ಕನ್ನಡ)</option>
                      <option value="Malayalam" style={{fontSize: "1em"}}>Malayalam (മലയാളം)</option>
                      <option value="Punjabi" style={{fontSize: "1em"}}>Punjabi (ਪੰਜਾਬੀ)</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={() => toggleReviewDetails(index)}
                  style={{marginTop: "1rem", padding: "0.5rem 1rem", backgroundColor: "#1a8a9f", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.9rem"}}
                >
                  {expandedReviews[index] ? "Hide Analysis" : "Show Quantitative Analysis"}
                </button>

                {expandedReviews[index] && (
                  <div style={{marginTop: "1rem", padding: "1rem", background: "rgba(0,0,0,0.05)", borderRadius: "8px"}}>
                    <h4 style={{marginTop: 0, color: "#333"}}>🔬 Quantitative Analysis - Why This Review is {r.prediction}</h4>
                    
                    <div style={{marginBottom: "1rem", padding: "1rem", background: r.prediction === "Fake" ? "#fff5f5" : r.prediction === "Suspicious" ? "#fffbf0" : "#f0fdf4", borderRadius: "6px", border: `1px solid ${r.prediction === "Fake" ? "#fecaca" : r.prediction === "Suspicious" ? "#fed7aa" : "#bbf7d0"}`}}>
                      <h5 style={{margin: "0 0 0.5rem 0", color: "#333"}}>🎯 Detection Reasoning:</h5>
                      {r.analysis.reasoning && r.analysis.reasoning.length > 0 ? (
                        <ul style={{margin: "0.5rem 0", paddingLeft: "1.5rem"}}>
                          {r.analysis.reasoning.map((reason, i) => (
                            <li key={i} style={{color: "#666", marginBottom: "0.25rem"}}>{reason}</li>
                          ))}
                        </ul>
                      ) : (
                        <p style={{color: "#666", margin: "0.5rem 0"}}>Review appears genuine based on natural language patterns and behavioral signals.</p>
                      )}
                    </div>

                    <h4 style={{color: "#333", marginBottom: "0.5rem"}}>📊 Behavioral Metrics</h4>
                    <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.5rem", fontSize: "0.9rem", marginBottom: "1rem"}}>
                      <div>📝 Word Count: <strong>{r.behavioral_features.word_count}</strong></div>
                      <div>🔠 Character Count: <strong>{r.behavioral_features.char_count}</strong></div>
                      <div>📢 Exclamations: <strong>{r.behavioral_features.exclamation_count}</strong></div>
                      <div>🔁 Max Repetition: <strong>{r.behavioral_features.max_word_repetition}</strong></div>
                      <div>💬 Generic Phrases: <strong>{r.behavioral_features.generic_phrase_count}</strong></div>
                      <div>🔤 Caps Ratio: <strong>{(r.behavioral_features.caps_ratio * 100).toFixed(1)}%</strong></div>
                    </div>
                    
                    <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "1rem", marginBottom: "1rem"}}>
                      <div style={{textAlign: "center", padding: "0.5rem", background: "#f5f5f5", borderRadius: "6px"}}>
                        <div style={{fontSize: "0.85rem", color: "#666"}}>ML Base Score</div>
                        <div style={{fontSize: "1.5rem", fontWeight: "bold", color: "#333"}}>{r.analysis.base_probability}%</div>
                      </div>
                      <div style={{textAlign: "center", padding: "0.5rem", background: "#f5f5f5", borderRadius: "6px"}}>
                        <div style={{fontSize: "0.85rem", color: "#666"}}>Adjustments</div>
                        <div style={{fontSize: "1.5rem", fontWeight: "bold", color: r.analysis.adjustments >= 0 ? "#ff9800" : "#4caf50"}}>
                          {r.analysis.adjustments > 0 ? '+' : ''}{r.analysis.adjustments}%
                        </div>
                      </div>
                      <div style={{textAlign: "center", padding: "0.5rem", background: "#f5f5f5", borderRadius: "6px"}}>
                        <div style={{fontSize: "0.85rem", color: "#666"}}>Final Score</div>
                        <div style={{fontSize: "1.5rem", fontWeight: "bold", color: r.prediction === "Fake" ? "#f44336" : r.prediction === "Suspicious" ? "#ff9800" : "#4caf50"}}>{r.analysis.behavioral_score}%</div>
                      </div>
                    </div>

                    <div style={{marginTop: "1.5rem"}}>
                      <h4 style={{color: "#333", marginBottom: "0.5rem"}}>📈 Confidence Breakdown</h4>
                      <div style={{display: "flex", gap: "1rem", alignItems: "center"}}>
                        <div style={{flex: 1}}>
                          <div style={{fontSize: "0.85rem", marginBottom: "0.25rem", color: "#666"}}>Fake Confidence: {r.confidence_fake}%</div>
                          <div style={{background: "#f5f5f5", borderRadius: "4px", overflow: "hidden", height: "20px"}}>
                            <div style={{background: "#f44336", height: "100%", width: `${r.confidence_fake}%`, transition: "width 0.3s"}}></div>
                          </div>
                        </div>
                        <div style={{flex: 1}}>
                          <div style={{fontSize: "0.85rem", marginBottom: "0.25rem", color: "#666"}}>Real Confidence: {r.confidence_real}%</div>
                          <div style={{background: "#f5f5f5", borderRadius: "4px", overflow: "hidden", height: "20px"}}>
                            <div style={{background: "#4caf50", height: "100%", width: `${r.confidence_real}%`, transition: "width 0.3s"}}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && !summary && !error && (
          <div style={{background: "#e6f7f9", padding: "80px 20px", textAlign: "center"}}>
            <div style={{fontSize: "5rem", marginBottom: "20px"}}>🔍</div>
            <h2 style={{color: "#1a8a9f", fontSize: "2rem", marginBottom: "15px"}}>Get the Result of Overall Reviews as Fake or Real</h2>
            <p style={{color: "#555", fontSize: "1.1rem"}}>Enter an Amazon product URL above to start analyzing reviews</p>
          </div>
        )}
      </div>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}