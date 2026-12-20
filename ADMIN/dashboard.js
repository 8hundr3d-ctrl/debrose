// dashboard.js - Admin-only Comment Analytics

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

// Supabase credentials
const supabase = createClient(
  "https://juyftsvwgyeudjrpekvb.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp1eWZ0c3Z3Z3lldWRqcnBla3ZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE2MjcwNzEsImV4cCI6MjA2NzIwMzA3MX0.FEJpM04STlwj3VKvEmnKFWgHzq0bhf2hcvCRbPRWKwA"
);

loadAnalytics();

async function loadAnalytics() {
  // 📅 Weekly comment counts
  const { data: weekly, error: weeklyErr } = await supabase.rpc(
    "get_weekly_comment_totals"
  );

  if (weeklyErr || !weekly) {
    console.error("❌ Error fetching weekly stats:", weeklyErr);
    return;
  }
  drawWeeklyChart(weekly);

  // 🔥 Top titles (manual aggregation)
  const { data: comments, error: commentsErr } = await supabase
    .from("comments")
    .select("title");

  if (commentsErr || !comments) {
    console.error("❌ Error fetching comments:", commentsErr);
    return;
  }

  // Group by title manually
  const counts = {};
  comments.forEach((c) => {
    const title = c.title || "Untitled";
    counts[title] = (counts[title] || 0) + 1;
  });

  // Convert to array and sort
  const topTitles = Object.entries(counts)
    .map(([title, count]) => ({ title, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  drawTopTitlesChart(topTitles);
}

// 📊 Bar chart for weekly comment stats
function drawWeeklyChart(data) {
  const ctx = document.getElementById("weeklyChart").getContext("2d");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: data.map((x) => formatWeek(x.week)),
      datasets: [
        {
          label: "Comments",
          data: data.map((x) => x.total_comments),
          backgroundColor: "#0d6efd",
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: { display: true, text: "Weekly Comments", color: "white" },
      },
      scales: {
        x: { ticks: { color: "white" } },
        y: { ticks: { color: "white" } },
      },
    },
  });
}

// 🔥 Horizontal bar chart for top commented titles
function drawTopTitlesChart(data) {
  const ctx = document.getElementById("topTitlesChart").getContext("2d");

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: data.map((x) => {
        const parts = x.title.match(/(.*?)(\d{4})/); // Match title and year
        if (parts) return `${parts[1].trim()} (${parts[2]})`;
        return x.title;
      }),
      datasets: [
        {
          label: "Comments",
          data: data.map((x) => x.count),
          backgroundColor: "#ffc107",
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      plugins: {
        legend: { display: false },
        title: { display: true, text: "Top Commented Titles", color: "white" },
      },
      scales: {
        x: { ticks: { color: "white" } },
        y: { ticks: { color: "white" } },
      },
    },
  });
}

// 📆 Format week string
function formatWeek(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "2-digit",
  });
}
