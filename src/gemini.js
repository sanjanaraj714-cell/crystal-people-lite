
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export async function getPerformanceInsights(
  quality,
  attendance,
  teamwork,
  comment
) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `Analyze this employee performance review.

Output Quality: ${quality}/5
Attendance: ${attendance}/5
Teamwork: ${teamwork}/5
Manager Feedback: ${comment}

Give:
1. Performance summary
2. Strengths
3. Areas to improve
4. Two practical suggestions

Use simple English and keep it concise.`,
            },
          ],
        },
      ],
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "Gemini API request failed");
  }

  return data.candidates?.[0]?.content?.parts?.[0]?.text ||
    "No insights generated.";
}
