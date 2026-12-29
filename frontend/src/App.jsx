import { useState } from "react";
import axios from "axios";
import { ShieldCheck, Link as LinkIcon, Mail, GraduationCap, House, History, AlertTriangle, CheckCircle2, Search } from "lucide-react";

const API = "http://localhost:5000/api/scan";
const questions = [
  { q: "An email asks you to share your OTP. What should you do?", a: ["Share it if the email looks official", "Never share it; contact the service directly", "Reply and ask why"], correct: 1 },
  { q: "What should you check before opening a link?", a: ["The actual domain name", "Only the logo", "The message colour"], correct: 0 },
  { q: "A message says your account will close in 5 minutes. This is:", a: ["Always genuine", "A possible pressure tactic", "Proof of a secure email"], correct: 1 },
  { q: "Which is safer?", a: ["Clicking an unexpected bank link", "Opening the bank app yourself", "Replying with your password"], correct: 1 },
  { q: "Does HTTPS guarantee a website is trustworthy?", a: ["Yes, always", "No, phishing sites can also use HTTPS", "Only on mobile"], correct: 1 },
  { q: "What is a common phishing sign?", a: ["Unexpected attachment", "Known sender and expected content", "A saved bookmark"], correct: 0 },
  { q: "What should you do with an unexpected attachment?", a: ["Open immediately", "Verify with the sender first", "Forward it to everyone"], correct: 1 },
  { q: "A shortened URL hides its destination. You should:", a: ["Trust it", "Be cautious and verify it", "Enter your login details"], correct: 1 },
  { q: "Where should you report a suspicious work email?", a: ["Your IT/security team", "Public social media", "Unknown reply address"], correct: 0 },
  { q: "What is the best response to a suspected phishing message?", a: ["Click to test it", "Do not interact; report and delete it", "Send personal details"], correct: 1 }
];

function App() {
  const [page, setPage] = useState("Home");
  const [url, setUrl] = useState("");
  const [emailText, setEmailText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  const scan = async (kind) => {
    setLoading(true); setError(""); setResult(null);
    try {
      const response = await axios.post(`${API}/${kind}`, kind === "url" ? { url } : { emailText });
      setResult(response.data);
    } catch (e) {
      setError(e.response?.data?.message || "Cannot connect to backend. Start the backend server and try again.");
    } finally { setLoading(false); }
  };

  const loadHistory = async () => {
    setPage("History");
    try {
      const response = await axios.get(`${API}/history`);
      setHistory(response.data.history || []);
    } catch { setHistory([]); }
  };

  const submitQuiz = async () => {
    const score = questions.reduce((sum, q, i) => sum + (Number(answers[i]) === q.correct ? 1 : 0), 0);
    setQuizResult(score);
    try { await axios.post(`${API}/quiz`, { score }); } catch { /* quiz still works without backend history */ }
  };

  const nav = [
    { name: "Home", icon: House },
    { name: "URL Checker", icon: LinkIcon },
    { name: "Email Analyzer", icon: Mail },
    { name: "Awareness Quiz", icon: GraduationCap }
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><ShieldCheck size={28}/><span>PhishGuard</span></div>
      <p className="side-label">MENU</p>
      {nav.map(item => <button key={item.name} className={`nav-btn ${page === item.name ? "active" : ""}`} onClick={() => {setPage(item.name); setResult(null); setError("");}}><item.icon size={18}/>{item.name}</button>)}
      <button className={`nav-btn ${page === "History" ? "active" : ""}`} onClick={loadHistory}><History size={18}/>Scan History</button>
      <div className="side-note"><ShieldCheck size={19}/><p>Think before you click. Stay safe online.</p></div>
    </aside>

    <main className="main">
      <header className="topbar"><div><span className="eyebrow">CYBER SECURITY AWARENESS</span><h1>{page}</h1></div><span className="status"><span/> Learning Mode</span></header>

      {page === "Home" && <section className="content">
        <div className="hero"><div><span className="pill">STAY ALERT. STAY SECURE.</span><h2>Stop phishing<br/><em>before it starts.</em></h2><p>Learn to identify suspicious links and messages before they put your information at risk.</p><button className="primary" onClick={() => setPage("URL Checker")}>Check a URL <Search size={17}/></button></div><div className="hero-art"><div className="shield-circle"><ShieldCheck size={86}/></div><span className="float-tag tag-one">URL protection</span><span className="float-tag tag-two">Email safety</span></div></div>
        <div className="section-heading"><div><span className="eyebrow">GET STARTED</span><h2>Explore the tools</h2></div></div>
        <div className="tool-grid">
          <Tool icon={<LinkIcon/>} title="URL Checker" desc="Review a link for common warning signs." action={() => setPage("URL Checker")}/>
          <Tool icon={<Mail/>} title="Email Analyzer" desc="Identify suspicious wording in messages." action={() => setPage("Email Analyzer")}/>
          <Tool icon={<GraduationCap/>} title="Awareness Quiz" desc="Test your phishing awareness knowledge." action={() => setPage("Awareness Quiz")}/>
        </div>
        <div className="tips"><h3><AlertTriangle size={19}/> Remember these safety tips</h3><div className="tip-grid"><p>Never share your password or OTP.</p><p>Check the real domain before clicking.</p><p>Be careful with urgent threats and prizes.</p></div></div>
      </section>}

      {page === "URL Checker" && <section className="content narrow">
        <div className="panel"><div className="panel-icon"><LinkIcon/></div><h2>Check a suspicious URL</h2><p className="muted">Paste a web address to check for common phishing indicators.</p><label>Website URL</label><input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com"/><button className="primary full" disabled={loading || !url.trim()} onClick={() => scan("url")}>{loading ? "Checking..." : "Analyze URL"} <Search size={17}/></button><Disclaimer/></div>
        <Result result={result} error={error}/>
      </section>}

      {page === "Email Analyzer" && <section className="content narrow">
        <div className="panel"><div className="panel-icon"><Mail/></div><h2>Analyze an email message</h2><p className="muted">Paste suspicious message text. Do not include confidential information.</p><label>Email content</label><textarea value={emailText} onChange={e => setEmailText(e.target.value)} placeholder="Paste the email message here..." rows="7"/><button className="primary full" disabled={loading || !emailText.trim()} onClick={() => scan("email")}>{loading ? "Analyzing..." : "Analyze Email"} <Search size={17}/></button><Disclaimer/></div>
        <Result result={result} error={error}/>
      </section>}

      {page === "Awareness Quiz" && <section className="content narrow"><div className="quiz-intro"><span className="eyebrow">TEST YOUR KNOWLEDGE</span><h2>Phishing Awareness Quiz</h2><p className="muted">Answer all 10 questions and check your score.</p></div>
        {questions.map((q, i) => <div className="question" key={i}><h3>{i+1}. {q.q}</h3>{q.a.map((a, j) => <label className="option" key={j}><input type="radio" name={`q${i}`} checked={String(answers[i]) === String(j)} onChange={() => setAnswers({...answers, [i]: j})}/>{a}</label>)}</div>)}
        <button className="primary full" disabled={Object.keys(answers).length !== 10} onClick={submitQuiz}>Submit Quiz</button>
        {quizResult !== null && <div className="result-card"><h2>Your score: {quizResult}/10</h2><p>{quizResult >= 8 ? "Excellent! You understand common phishing warning signs." : quizResult >= 5 ? "Good effort. Review the safety tips and try again." : "Keep learning. Review the awareness tips and retry the quiz."}</p></div>}
      </section>}

      {page === "History" && <section className="content"><div className="panel"><h2>Recent Activity</h2><p className="muted">Latest scans and quiz results saved in MongoDB.</p>{history.length === 0 ? <p className="empty">No saved activity yet. Configure MongoDB and complete a scan or quiz.</p> : history.map((h, i) => <div className="history-row" key={h._id || i}><div><b>{h.type.toUpperCase()}</b><p>{h.verdict}</p></div><span>{new Date(h.createdAt).toLocaleString()}</span></div>)}</div></section>}
      <footer>PhishGuard · Educational project · Rule-based checks only</footer>
    </main>
  </div>;
}

function Tool({icon, title, desc, action}) {
  return <button className="tool-card" onClick={action}><span className="tool-icon">{icon}</span><h3>{title}</h3><p>{desc}</p><span className="card-link">Explore tool →</span></button>;
}
function Disclaimer() { return <p className="disclaimer">Educational checks only. A result cannot guarantee that a link or message is safe.</p>; }
function Result({result, error}) {
  if (error) return <div className="error-box">{error}</div>;
  if (!result) return null;
  const high = result.verdict === "High Risk";
  return <div className="result-card"><div className={`verdict ${high ? "danger" : result.score ? "warn" : "safe"}`}>{high ? <AlertTriangle/> : <CheckCircle2/>}<div><small>ANALYSIS RESULT</small><h2>{result.verdict}</h2></div><b>{result.score}/100</b></div><h3>What we noticed</h3><ul>{result.findings.map((f, i) => <li key={i}>{f}</li>)}</ul><div className="advice"><b>Safety advice</b><p>{result.advice}</p></div></div>;
}
export default App;
