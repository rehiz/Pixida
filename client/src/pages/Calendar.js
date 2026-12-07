import Navbar from "../components/Navbar.js"
import { useCurrentUser } from "../ProtectedRoute.js";
import { useState,useEffect } from "react";
import PageTransition from "../components/PageTransition.js";
import { MdChevronLeft, MdChevronRight, MdClose } from "react-icons/md";
import "../css/Calendar.css"


const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["January","February","March","April","May","June",
                 "July","August","September","October","November","December"];

export default function Calendar(){
    const { username } = useCurrentUser();
    const today = new Date();
    const [year,setYear] = useState(today.getFullYear());
    const [month,setMonth] = useState(today.getMonth());
    const [notes,setNotes] = useState({});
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
        const token = localStorage.getItem("token");
        if (!noteText.trim()) return;
        try{
            const res = await fetch("/api/notes",{
            method: "POST",
            headers: { "Content-Type": "application/json",Authorization: `Bearer ${token}`,},
            body: JSON.stringify({date:selectedDay,text:noteText })
            });
            if (res.status === 401) {
                localStorage.removeItem("token");
                window.location.href = "/";
                return;
              }
            setNotes(prev => ({ ...prev, [selectedDay]: noteText }));
            setSelectedDay(null);
            setNoteText("");
        }catch(err){
            console.log(err);
        }
    }

    async function delete_note(){
        const token = localStorage.getItem("token");
        try{
            const res = await fetch(`/api/notes/${selectedDay}`,{
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}`}
                });
            if (res.status === 401) {
                localStorage.removeItem("token");
                window.location.href = "/";
                return;
            }
            setSelectedDay(null);
            setNoteText("");
            fetch_notes();
        }catch(err){
            console.log(err); 
        }
    }
    

    async function fetch_notes(){
        const token = localStorage.getItem("token");
        try{
            const res = await fetch("/api/notes",{
            method: "GET",
            headers: { Authorization: `Bearer ${token}`,},
            });
            if (res.status === 401) {
                localStorage.removeItem("token");
                window.location.href = "/";
                return;
              }
            const data = await res.json();
            const map = {};
            data.forEach(n => { map[n.date] = n.text; });
            setNotes(map);
        }catch(err){
            console.log(err);
        }
    }

    function closeNote(){
        setSelectedDay(null);
        setNoteText("");
    }

    // Keys are "year-month-day" with a 0-based month
    function formatKey(key){
        const [y,m,d] = key.split("-");
        return `${d} ${MONTHS[m]} ${y}`;
    }

    const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;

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
                        className={`date-cell ${selectedDay === dateKey ? "selected" : ""} ${todayKey === dateKey ? "today" : ""}`}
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
                        autoFocus
                    />
                    <div className="modal_bottom">
                        {notes[selectedDay] && <button type="button" className="delete_note" onClick={delete_note}>Delete note</button>}
                        <button type="button" className="save_note" onClick={save_note}>Save note</button>
                    </div>
                </div>
            </div>
        }
        </>
    );
}
