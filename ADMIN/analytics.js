import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const supabase = createClient(
  "https://juyftsvwgyeudjrpekvb.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp1eWZ0c3Z3Z3lldWRqcnBla3ZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE2MjcwNzEsImV4cCI6MjA2NzIwMzA3MX0.FEJpM04STlwj3VKvEmnKFWgHzq0bhf2hcvCRbPRWKwA"
);

// Load and render all charts
renderTopTitlesChart();
renderWeeklyChart();

async function renderTopTitlesChart() {
  const { data, error } = await supabase
    .from("comments")
    .select("title", { count: "exact", head: false });

  if (error) return console.error("Error fetching top titles:", error);

  // Count comments per title
  const counts = {};
  data.forEach(({ title }) => {
    counts[title] = (counts[title] || 0) + 1;
  });

  const sorted = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  // Format title (e.g., "Soul2020 8.5 animation" -> "Soul (2020)")
  const labels = sorted.map(([title]) => {
    const match = title.match(/(.*?)(\d{4})/); // extract title and year
    return match ? `${match[1].trim()} (${match[2]})` : title;
  });

  const values = sorted.map(([, count]) => count);

  new Chart(document.getElementById("topTitlesChart"), {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Comments",
          data: values,
          backgroundColor: "rgba(0, 123, 255, 0.6)",
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: { display: true, text: "Top Commented Titles", color: "#fff" },
      },
      scales: {
        x: { ticks: { color: "#fff" } },
        y: { ticks: { color: "#fff" } },
      },
    },
  });
}

async function renderWeeklyChart() {
  const { data, error } = await supabase.from("comments").select("created_at");

  if (error) return console.error("Error loading weekly data:", error);

  const weeks = {};
  data.forEach(({ created_at }) => {
    const date = new Date(created_at);
    const weekStart = new Date(date.setDate(date.getDate() - date.getDay()))
      .toISOString()
      .slice(0, 10);
    weeks[weekStart] = (weeks[weekStart] || 0) + 1;
  });

  const sortedWeeks = Object.entries(weeks).sort(
    (a, b) => new Date(a[0]) - new Date(b[0])
  );
  const labels = sortedWeeks.map(([week]) => week);
  const values = sortedWeeks.map(([, count]) => count);

  new Chart(document.getElementById("weeklyChart"), {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Comments per Week",
          data: values,
          borderColor: "#ffc107",
          backgroundColor: "rgba(255, 193, 7, 0.3)",
          fill: true,
        },
      ],
    },
  });
}
