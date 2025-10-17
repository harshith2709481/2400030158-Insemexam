import React, { useMemo, useState } from "react";
import "./App.css";

/**
 * Example events array.
 * Use ISO date format: YYYY-MM-DD
 */
const EVENTS = [
  { date: "2025-10-15", title: "Meeting with Team", description: "Discuss project updates." },
  { date: "2025-10-17", title: "React Workshop", description: "Learn advanced React concepts." },
  { date: "2025-10-17", title: "Code Review", description: "Review PRs and refactor." },
  { date: "2025-10-20", title: "Client Call", description: "Review requirements." },
];

function toISO(year, monthIndexZeroBased, day) {
  // monthIndexZeroBased is 0..11
  const y = String(year);
  const m = String(monthIndexZeroBased + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function App() {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonthIndex = today.getMonth(); // 0..11

  const [selectedDate, setSelectedDate] = useState(null); // ISO string "YYYY-MM-DD"

  // Compute calendar data for current month
  const { daysInMonth, firstWeekday, monthLabel, cells } = useMemo(() => {
    const firstOfMonth = new Date(currentYear, currentMonthIndex, 1);
    const daysInMonthCalc = new Date(currentYear, currentMonthIndex + 1, 0).getDate();

    // JS getDay(): 0=Sunday ... 6=Saturday
    const firstWeekdayCalc = firstOfMonth.getDay();

    const monthLabelCalc = firstOfMonth.toLocaleString("default", {
      month: "long",
      year: "numeric",
    });

    // Build grid cells: leading empty slots + days
    const leadingEmpty = Array(firstWeekdayCalc).fill(null);
    const dayNumbers = Array.from({ length: daysInMonthCalc }, (_, i) => i + 1);

    const cellsCalc = [...leadingEmpty, ...dayNumbers];

    return {
      daysInMonth: daysInMonthCalc,
      firstWeekday: firstWeekdayCalc,
      monthLabel: monthLabelCalc,
      cells: cellsCalc,
    };
  }, [currentYear, currentMonthIndex]);

  const eventsByDate = useMemo(() => {
    const map = new Map();
    EVENTS.forEach((e) => {
      if (!map.has(e.date)) map.set(e.date, []);
      map.get(e.date).push(e);
    });
    return map;
  }, []);

  const selectedEvents = useMemo(() => {
    if (!selectedDate) return [];
    return eventsByDate.get(selectedDate) || [];
  }, [selectedDate, eventsByDate]);

  const todayISO = toISO(currentYear, currentMonthIndex, today.getDate());

  const handleDayClick = (dayNumber) => {
    if (!dayNumber) return;
    const iso = toISO(currentYear, currentMonthIndex, dayNumber);
    setSelectedDate((prev) => (prev === iso ? null : iso)); // toggle select on second click
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Events Calendar</h1>
        <p className="sub">Select a date to view events for this month</p>
      </header>

      <section className="calendar">
        <div className="calendar-header">
          <h2 className="month-label">{monthLabel}</h2>
        </div>

        <div className="weekday-row">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((w) => (
            <div key={w} className="weekday">
              {w}
            </div>
          ))}
        </div>

        <div className="grid">
          {cells.map((cell, idx) => {
            if (cell === null) {
              return <div key={`empty-${idx}`} className="cell empty" aria-hidden />;
            }

            const iso = toISO(currentYear, currentMonthIndex, cell);
            const isSelected = selectedDate === iso;
            const isToday = iso === todayISO;
            const hasEvents = eventsByDate.has(iso);

            return (
              <button
                key={`day-${cell}-${idx}`}
                type="button"
                className={[
                  "cell day",
                  isSelected ? "selected" : "",
                  isToday ? "today" : "",
                  hasEvents ? "has-events" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => handleDayClick(cell)}
                aria-pressed={isSelected}
                aria-label={`Day ${cell}${hasEvents ? " (has events)" : ""}`}
              >
                <span className="number">{cell}</span>
                {hasEvents && <span className="event-dot" />}
              </button>
            );
          })}
        </div>
      </section>

      <section className="events-panel">
        <div className="events-header">
          <h3>
            {selectedDate
              ? `Events on ${new Date(selectedDate).toLocaleDateString(undefined, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}`
              : "Select a date to view events"}
          </h3>
        </div>

        {selectedDate ? (
          selectedEvents.length ? (
            <ul className="events-list">
              {selectedEvents.map((evt, i) => (
                <li key={`${evt.date}-${i}`} className="event-card">
                  <div className="event-title">{evt.title}</div>
                  <div className="event-desc">{evt.description}</div>
                  <div className="event-date">{evt.date}</div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="no-events">No events scheduled for this date.</div>
          )
        ) : (
          <div className="hint">Click a date above to see details.</div>
        )}
      </section>
    </div>
  );
}

export default App;
``