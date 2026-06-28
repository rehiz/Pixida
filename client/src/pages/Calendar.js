import Navbar from "../components/Navbar.js"
import { useLocation } from "react-router-dom";
import { useState,useEffect } from "react";
import PageTransition from "../components/PageTransition.js";
import "../css/Calendar.css"


const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["January","February","March","April","May","June",
                 "July","August","September","October","November","December"];

export default function Calendar(){
    const location = useLocation();
    const username = location.state.username;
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

    return(
        <PageTransition>
        <main className="calendar_page"> 
            <Navbar username={username} page="calendar"/>
            <div className="calendar"> 
                <div className="month-panel">
                    <button className="prev_btn" onClick={()=>changeMonth(-1)}>&#8592;</button>
                    <span className="month">{MONTHS[month]}&nbsp;&nbsp;{year}</span>
                    <button className="next_btn" onClick={()=>changeMonth(+1)}>&#8594;</button>
                </div>
                <div className="days">
                    {DAYS.map(day =>
                        <div key={day} className="day-name">{day}</div>    
                    )}
                </div>
                <div className="dates">
                {/* empty cells before the 1st */}
                {Array.from({ length: firstDayOffset }).map((_,i) => (
                    <div key={`empty-${i}`} className="empty-cell"></div>
                ))}

                {/* actual day cells */}
                {Array.from({ length: daysInMonth }).map((_,i) => {
                    const dayNum = i + 1;
                    const dateKey = `${year}-${month}-${dayNum}`;
                    return(
                    <div
                        key={dayNum}
                        className={`date-cell ${selectedDay === dateKey ? "selected" : ""} ${notes[dateKey] ? "has-note" : ""}`}
                        onClick={() => setSelectedDay(dateKey)}
                    >
                        <span className="date-num">{dayNum}</span>
                        {notes[dateKey] && <span className="note-preview">{notes[dateKey]}</span>}
                    </div>
                    );
                })}
                </div>

                
                
            
            </div>
            {selectedDay && 
                <div className="modal">
                    <div className="modal_card">
                        <div className="modal_top">
                            <div className="card_day">{selectedDay.split("-").reverse().join("-")}</div>
                            <button className="close_modal" onClick={()=>{setSelectedDay(null);setNoteText("");}}>{"\u00D7"}</button>
                        </div>
                        <div className="note">
                            <textarea
                                className="note_text"
                                value={noteText}
                                onChange={e => setNoteText(e.target.value)}
                                placeholder="Write your note..."
                            />
                        </div>
                        <div className="modal_bottom">
                            <button className="delete_note"  onClick={delete_note}>Delete note</button>
                            <button className="save_note" onClick={save_note}>Save note</button>
                        </div>
                    
                    </div>
                </div>
            }
        </main>
        </PageTransition>
    );
}