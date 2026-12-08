import Navbar from "../components/Navbar.js"
import { useCurrentUser } from "../ProtectedRoute.js";
import { useState,useEffect } from "react";
import { request } from "../api.js";
import ConfirmDelete from "../components/ConfirmDelete.js";
import { formatDay } from "../components/constants.js";
import PageTransition from "../components/PageTransition.js";
import { MdChevronLeft, MdChevronRight, MdClose } from "react-icons/md";
import "../css/Calendar.css"


const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["January","February","March","April","May","June",
                 "July","August","September","October","November","December"];

// Keys are "year-month-day" with a 0-based month
function keyToDate(key){
    return new Date(...key.split("-").map(Number));
}

export default function Calendar(){
    const { username } = useCurrentUser();
    const today = new Date();
    const [year,setYear] = useState(today.getFullYear());
    const [month,setMonth] = useState(today.getMonth());
    const [notes,setNotes] = useState({});
    const [loaded,setLoaded] = useState(false);
    const [loadError,setLoadError] = useState("");
    const [saveError,setSaveError] = useState("");
    const [saving,setSaving] = useState(false);
    const [selectedDay,setSelectedDay] = useState(null);
    const [noteText,setNoteText] = useState("");
    // Days in this month
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayJs = new Date(year,month,1).getDay();
    let firstDayOffset;
    if (firstDayJs === 0) {
        firstDayOffset = 6;
    } else {
        firstDayOffset = firstDayJs - 1;
    }

    function changeMonth(num){
        if (num === 1){
            if(month === 11){
                setMonth(0);
                setYear(year+1);
                return;
            }
            setMonth(month+1);
        }
        if (num === -1){
            if(month === 0){
                setMonth(11);
                setYear(year-1);
                return;
            }
            setMonth(month-1);
        }
    }
    useEffect(() => {
        fetch_notes();
    },[]);

    useEffect(() => {
        if (selectedDay) {
          setNoteText(notes[selectedDay] || "");
        }
      },[selectedDay,notes]);

    async function save_note(){
        const text = noteText.trim();
        if (!text && !notes[selectedDay]) return;
        setSaving(true);
        setSaveError("");
        try{
            if (text) {
                await request("/api/notes", "POST", { date: selectedDay, text: noteText });
                setNotes(prev => ({ ...prev, [selectedDay]: noteText }));
                closeNote();
            } else {
                await delete_note();   // saved with nothing in it
            }
        }catch(err){
            setSaveError(err.message);
        }finally{
            setSaving(false);
        }
    }

    async function delete_note(){
        await request(`/api/notes/${selectedDay}`, "DELETE");
        setNotes(({ [selectedDay]: _, ...rest }) => rest);
        closeNote();
    }

    async function fetch_notes(){
        setLoadError("");
        try{
            const data = await request("/api/notes");
            setNotes(Object.fromEntries(data.map(n => [n.date, n.text])));
            setLoaded(true);
        }catch(err){
            setLoadError(err.message);
        }
    }

    function closeNote(){
        setSelectedDay(null);
        setNoteText("");
        setSaveError("");
    }

    function openDay(key){
        const date = keyToDate(key);
        setYear(date.getFullYear());
        setMonth(date.getMonth());
        setSelectedDay(key);
    }

    function formatKey(key){
        const [y,m,d] = key.split("-");
        return `${d} ${MONTHS[m]} ${y}`;
    }

    const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
    const todayStart = keyToDate(todayKey);

    const upcoming = Object.keys(notes)
        .filter(key => keyToDate(key) >= todayStart)
        .sort((a,b) => keyToDate(a) - keyToDate(b))
        .slice(0, 6);

    function upcomingLabel(key){
        if (key === todayKey) return "Today";
        const [y,m,d] = key.split("-");
        const label = formatDay(`${y}-${String(+m + 1).padStart(2,"0")}-${d.padStart(2,"0")}`);
        return +y === today.getFullYear() ? label : `${label} ${y}`;
    }

    return(
        <>
        <Navbar username={username} page="calendar"/>
        <div className="home_backdrop dim" aria-hidden="true" />
        <PageTransition>
        <main className="calendar_page">
            <div className="calendar panel">
                <div className="panel_head panel_head--row">
                    <h1 className="month">{MONTHS[month]} <span>{year}</span></h1>
                    <div className="month_nav">
                        <button type="button" aria-label="Previous month" onClick={()=>changeMonth(-1)}><MdChevronLeft /></button>
                        <button type="button" aria-label="Next month" onClick={()=>changeMonth(+1)}><MdChevronRight /></button>
                    </div>
                </div>
                <div className="days">
                    {DAYS.map(day =>
                        <div key={day} className="day-name">{day}</div>
                    )}
                </div>
                <div className="dates">
                {/* empty cells before the 1st */}
                {Array.from({ length: firstDayOffset }).map((_,i) => (
                    <div key={`empty-${i}`}></div>
                ))}

                {/* actual day cells */}
                {Array.from({ length: daysInMonth }).map((_,i) => {
                    const dayNum = i + 1;
                    const dateKey = `${year}-${month}-${dayNum}`;
                    return(
                    <button
                        type="button"
                        key={dayNum}
                        className={`date-cell ${selectedDay === dateKey ? "selected" : ""} ${todayKey === dateKey ? "today" : ""} ${notes[dateKey] ? "has-note" : ""} ${new Date(year,month,dayNum) < todayStart ? "past" : ""}`}
                        disabled={!loaded}
                        aria-current={todayKey === dateKey ? "date" : undefined}
                        onClick={() => setSelectedDay(dateKey)}
                    >
                        <span className="date-num">{dayNum}</span>
                        {notes[dateKey] && <span className="note-preview">{notes[dateKey]}</span>}
                    </button>
                    );
                })}
                </div>
            </div>
            <aside className="upcoming panel">
                <div className="panel_head"><h2 className="section_title">Coming up</h2></div>
                <div className="panel_body">
                    {loadError && (
                        <div className="load_error" role="alert">
                            {loadError}
                            <button type="button" className="show_more_btn" onClick={fetch_notes}>Try again</button>
                        </div>
                    )}
                    {loaded && upcoming.length === 0 && (
                        <div className="panel_empty">
                            <div>Nothing planned yet</div>
                            Pick a day to add a note
                        </div>
                    )}
                    {upcoming.map(key => (
                        <button type="button" key={key} className="upcoming_note" onClick={() => openDay(key)}>
                            <span className="upcoming_day">{upcomingLabel(key)}</span>
                            <span className="upcoming_text">{notes[key]}</span>
                        </button>
                    ))}
                </div>
            </aside>
        </main>
        </PageTransition>
        {selectedDay &&
            <div className="modal" onKeyDown={e => e.key === "Escape" && closeNote()}>
                <div className="modal_card" role="dialog" aria-modal="true" aria-labelledby="note_day">
                    <div className="modal_top">
                        <h2 className="card_day" id="note_day">{formatKey(selectedDay)}</h2>
                        <button type="button" className="close_modal" aria-label="Close" onClick={closeNote}><MdClose /></button>
                    </div>
                    <textarea
                        className="note_text"
                        aria-label="Note"
                        value={noteText}
                        onChange={e => setNoteText(e.target.value)}
                        placeholder="Plans for this day"
                        maxLength={2000}
                        autoFocus
                    />
                    {saveError && <span className="form_error" role="alert">{saveError}</span>}
                    <div className="modal_bottom">
                        {notes[selectedDay] && <ConfirmDelete label="Delete note" question="Delete this note?" onDelete={delete_note} />}
                        <button type="button" className="save_note" disabled={saving || (!noteText.trim() && !notes[selectedDay])} onClick={save_note}>Save note</button>
                    </div>
                </div>
            </div>
        }
        </>
    );
}
