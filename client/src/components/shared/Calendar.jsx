import { useEffect, useState } from "react";
import api from "../../utils/axios";
import toast from "react-hot-toast";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June",
  "July","August","September","October","November","December"];

const Calendar = () => {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today);
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", color: "#1877f2" });
  const [todayNotified, setTodayNotified] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  // Check for today's events and notify
  useEffect(() => {
    if (events.length > 0 && !todayNotified) {
      const todayStr = today.toDateString();
      const todayEvents = events.filter(
        (e) => new Date(e.date).toDateString() === todayStr
      );
      if (todayEvents.length > 0) {
        todayEvents.forEach((e) => {
          toast(`📅 Today: ${e.title}`, { duration: 5000 });
        });
        setTodayNotified(true);
      }
    }
  }, [events]);

  const fetchEvents = async () => {
    try {
      const res = await api.get("/calendar");
      setEvents(res.data.events);
    } catch {
      console.error("Failed to load calendar events");
    }
  };

  const handleAddEvent = async () => {
    if (!form.title.trim() || !selectedDate)
      return toast.error("Title and date required");
    try {
      const res = await api.post("/calendar", {
        ...form,
        date: selectedDate,
      });
      setEvents([...events, res.data.event]);
      setForm({ title: "", description: "", color: "#1877f2" });
      setShowForm(false);
      toast.success("Event added!");
    } catch {
      toast.error("Failed to add event");
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await api.delete(`/calendar/${eventId}`);
      setEvents(events.filter((e) => e._id !== eventId));
      toast.success("Event deleted");
    } catch {
      toast.error("Failed to delete event");
    }
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getEventsForDay = (day) => {
    const dateStr = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day
    ).toDateString();
    return events.filter((e) => new Date(e.date).toDateString() === dateStr);
  };

  const handleDayClick = (day) => {
    const clicked = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day
    );
    setSelectedDate(clicked.toISOString());
    setShowForm(true);
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.calHeader}>
          <button style={styles.navBtn} onClick={prevMonth}>‹</button>
          <span style={styles.monthTitle}>
            {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <button style={styles.navBtn} onClick={nextMonth}>›</button>
        </div>

        {/* Day Names */}
        <div style={styles.dayNames}>
          {DAYS.map((d) => (
            <div key={d} style={styles.dayName}>{d}</div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div style={styles.grid}>
          {/* Empty cells before first day */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} style={styles.emptyCell} />
          ))}

          {/* Day cells */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dayEvents = getEventsForDay(day);
            const isToday =
              day === today.getDate() &&
              currentDate.getMonth() === today.getMonth() &&
              currentDate.getFullYear() === today.getFullYear();

            return (
              <div
                key={day}
                style={{
                  ...styles.dayCell,
                  background: isToday ? "#1877f2" : "#fff",
                  color: isToday ? "#fff" : "#1c1e21",
                }}
                onClick={() => handleDayClick(day)}
              >
                <span style={styles.dayNumber}>{day}</span>
                {dayEvents.length > 0 && (
                  <div style={styles.eventDots}>
                    {dayEvents.slice(0, 2).map((e) => (
                      <div
                        key={e._id}
                        style={{
                          ...styles.dot,
                          background: isToday ? "#fff" : e.color,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Event Form */}
        {showForm && (
          <div style={styles.eventForm}>
            <div style={styles.formHeader}>
              <span style={styles.formTitle}>
                📅 {selectedDate ? new Date(selectedDate).toDateString() : ""}
              </span>
              <button
                style={styles.closeBtn}
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            {/* Existing events for selected day */}
            {events
              .filter(
                (e) =>
                  selectedDate &&
                  new Date(e.date).toDateString() ===
                    new Date(selectedDate).toDateString()
              )
              .map((e) => (
                <div key={e._id} style={styles.existingEvent}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <div style={{ ...styles.dot, background: e.color }} />
                    <span style={{ fontSize: "13px", fontWeight: "600" }}>{e.title}</span>
                  </div>
                  <button
                    style={styles.deleteDot}
                    onClick={() => handleDeleteEvent(e._id)}
                  >
                    ×
                  </button>
                </div>
              ))}

            <input
              style={styles.input}
              placeholder="Event title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <input
              style={{ ...styles.input, marginTop: "6px" }}
              placeholder="Description (optional)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
              <label style={{ fontSize: "13px", color: "#65676b" }}>Color:</label>
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                style={{ width: "32px", height: "32px", border: "none", cursor: "pointer", borderRadius: "4px" }}
              />
            </div>
            <button style={styles.addBtn} onClick={handleAddEvent}>
              Add Event
            </button>
          </div>
        )}
      </div>

      {/* Upcoming Events */}
      {events.length > 0 && (
        <div style={styles.upcomingCard}>
          <h4 style={styles.upcomingTitle}>📌 Upcoming</h4>
          {events
            .filter((e) => new Date(e.date) >= new Date(today.setHours(0, 0, 0, 0)))
            .slice(0, 3)
            .map((e) => (
              <div key={e._id} style={styles.upcomingItem}>
                <div style={{ ...styles.dot, background: e.color, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={styles.upcomingEventTitle}>{e.title}</div>
                  <div style={styles.upcomingDate}>
                    {new Date(e.date).toDateString()}
                  </div>
                </div>
                <button
                  style={styles.deleteDot}
                  onClick={() => handleDeleteEvent(e._id)}
                >
                  ×
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  wrapper: { display: "flex", flexDirection: "column", gap: "12px" },
  card: { background: "#fff", borderRadius: "12px", padding: "16px", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" },
  calHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  monthTitle: { fontWeight: "700", fontSize: "15px" },
  navBtn: { background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#1877f2", fontWeight: "700", padding: "0 8px" },
  dayNames: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: "4px" },
  dayName: { textAlign: "center", fontSize: "11px", fontWeight: "600", color: "#65676b", padding: "4px 0" },
  grid: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" },
  emptyCell: { height: "36px" },
  dayCell: { height: "36px", borderRadius: "6px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", position: "relative" },
  dayNumber: { fontSize: "13px", fontWeight: "600" },
  eventDots: { display: "flex", gap: "2px", marginTop: "1px" },
  dot: { width: "5px", height: "5px", borderRadius: "50%" },
  eventForm: { marginTop: "12px", borderTop: "1px solid #f0f2f5", paddingTop: "12px" },
  formHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" },
  formTitle: { fontWeight: "600", fontSize: "13px", color: "#65676b" },
  closeBtn: { background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#65676b" },
  existingEvent: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f0f2f5", borderRadius: "6px", padding: "6px 10px", marginBottom: "6px" },
  input: { width: "100%", padding: "8px 12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "13px", outline: "none", fontFamily: "inherit" },
  addBtn: { width: "100%", marginTop: "8px", padding: "8px", background: "#1877f2", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "13px" },
  deleteDot: { background: "none", border: "none", cursor: "pointer", color: "#65676b", fontSize: "16px", padding: "0 2px" },
  upcomingCard: { background: "#fff", borderRadius: "12px", padding: "16px", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" },
  upcomingTitle: { fontWeight: "700", fontSize: "14px", marginBottom: "10px" },
  upcomingItem: { display: "flex", alignItems: "center", gap: "8px", padding: "6px 0", borderBottom: "1px solid #f0f2f5" },
  upcomingEventTitle: { fontSize: "13px", fontWeight: "600" },
  upcomingDate: { fontSize: "12px", color: "#65676b" },
};

export default Calendar;