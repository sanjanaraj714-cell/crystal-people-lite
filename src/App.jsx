import { getPerformanceInsights } from "./gemini";
import { supabase } from "./supabaseClient";
import { useState, useEffect } from "react";
import "./App.css";

const employees = [
  { id: 1, name: "Aarav Sharma", role: "Software Developer" },
  { id: 2, name: "Priya Singh", role: "UI Designer" },
  { id: 3, name: "Rahul Verma", role: "Backend Developer" },
  { id: 4, name: "Ananya Das", role: "QA Engineer" },
  { id: 5, name: "Rohan Kumar", role: "Business Analyst" },
];

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [role, setRole] = useState("Manager");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(employees[0].id);
  const [quality, setQuality] = useState(3);
  const [attendance, setAttendance] = useState(3);
  const [teamwork, setTeamwork] = useState(3);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [reviews, setReviews] = useState([]);
const [loadingReviews, setLoadingReviews] = useState(false);
const [aiInsight, setAiInsight] = useState("");
const [aiLoading, setAiLoading] = useState(false);

useEffect(() => {
  if (!loggedIn || role !== "Employee") return;

  async function fetchReviews() {
    setLoadingReviews(true);

    const { data, error } = await supabase
      .from("monthly_reviews")
      .select("*")
      .eq("employee_id", 3)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setMessage("Unable to load reviews: " + error.message);
    } else {
      setReviews(data);
    }

    setLoadingReviews(false);
  }

  fetchReviews();
}, [loggedIn, role]);

  async function generateAIInsights(review) {
  setAiLoading(true);
  setAiInsight("");

  try {
    const result = await getPerformanceInsights(
      review.output_quality,
      review.attendance,
      review.teamwork,
      review.comment
    );

    setAiInsight(result);
  } catch (error) {
    console.error(error);
    setAiInsight("Unable to generate AI insights: " + error.message);
  } finally {
    setAiLoading(false);
  }
}

  function handleLogin(e) {
    e.preventDefault();

    if (
      (role === "Manager" &&
        email === "manager@crystal.com" &&
        password === "manager123") ||
      (role === "Employee" &&
        email === "employee1@crystal.com" &&
        password === "employee123")
    ) {
      setLoggedIn(true);
      setMessage("");
    } else {
      setMessage("Invalid email or password.");
    }
  }

  
async function submitReview(e) {
  e.preventDefault();
  setMessage("Saving review...");

  const employee = employees.find(
    (emp) => emp.id === selectedEmployee
  );

  const { error } = await supabase
    .from("monthly_reviews")
    .insert([
      {
        employee_id: selectedEmployee,
        employee_name: employee.name,
        output_quality: quality,
        attendance: attendance,
        teamwork: teamwork,
        comment: comment,
        review_month: new Date().toLocaleString("en-IN", {
          month: "long",
          year: "numeric",
        }),
      },
    ]);

  if (error) {
    console.error(error);
    setMessage("Error saving review: " + error.message);
    return;
  }

  setMessage("Review saved successfully in Supabase!");
  setComment("");
}

  if (!loggedIn) {
    return (
      <main className="login-page">
        <section className="login-card">
          <h1>Crystal People</h1>
          <p>Performance Management</p>
          <h2>Welcome Back</h2>
          <p>Sign in to continue.</p>

          <div className="role-switch">
            <button onClick={() => setRole("Manager")}>Manager</button>
            <button onClick={() => setRole("Employee")}>Employee</button>
          </div>

          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit">Sign In →</button>
          </form>
          {message && <p>{message}</p>}
          <small>Demo access is available for testing.</small>
        </section>
      </main>
    );
  }

  if (role === "Employee") {
  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Crystal People</h1>
          <p>Employee Dashboard — Aarav Sharma</p>
        </div>
        <button onClick={() => setLoggedIn(false)}>Log Out</button>
      </header>

      <h2>My Performance History</h2>
      <p>View your monthly ratings and manager feedback.</p>

      {loadingReviews && <p>Loading your reviews...</p>}

      {!loadingReviews && reviews.length === 0 && (
        <p>No performance reviews available yet.</p>
      )}

      {reviews.map((review) => (
        <section className="review-card" key={review.id}>
          <h3>{review.review_month}</h3>
          <p>Output Quality: {review.output_quality}/5</p>
          <p>Attendance: {review.attendance}/5</p>
          <p>Teamwork: {review.teamwork}/5</p>
          <p><strong>Manager Feedback:</strong></p>
          <p>{review.comment}</p>
          <button
  onClick={() => generateAIInsights(review)}
  disabled={aiLoading}
>
  {aiLoading ? "Generating AI Insights..." : "Generate AI Insights"}
</button>

{aiInsight && (
  <section className="review-card">
    <h3>AI Performance Insights</h3>
    <p style={{ whiteSpace: "pre-wrap" }}>{aiInsight}</p>
  </section>
)}
        </section>
      ))}
    </main>
  );
}

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Crystal People</h1>
          <p>Manager Dashboard</p>
        </div>
        <button onClick={() => setLoggedIn(false)}>Log Out</button>
      </header>

      <h2>Monthly Performance Review</h2>
      <p>Evaluate employee performance and share feedback.</p>

      <form className="review-card" onSubmit={submitReview}>
        <label>Select Employee</label>
        <select
          value={selectedEmployee}
          onChange={(e) => setSelectedEmployee(Number(e.target.value))}
        >
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.name} — {employee.role}
            </option>
          ))}
        </select>

        <label>Output Quality: {quality}/5</label>
        <input
          type="range"
          min="1"
          max="5"
          value={quality}
          onChange={(e) => setQuality(Number(e.target.value))}
        />

        <label>Attendance: {attendance}/5</label>
        <input
          type="range"
          min="1"
          max="5"
          value={attendance}
          onChange={(e) => setAttendance(Number(e.target.value))}
        />

        <label>Teamwork: {teamwork}/5</label>
        <input
          type="range"
          min="1"
          max="5"
          value={teamwork}
          onChange={(e) => setTeamwork(Number(e.target.value))}
        />

        <label>Monthly Feedback</label>
        <textarea
          rows="5"
          placeholder="Write employee feedback..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
        />

        <button type="submit">Submit Review</button>
        {message && <p>{message}</p>}
      </form>
    </main>
  );
}

export default App;
