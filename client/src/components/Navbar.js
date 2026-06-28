import { FaBars } from "react-icons/fa";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaRegCompass }   from "react-icons/fa";
export default function Navbar({username,page}) {
    const [nav_menu, SetNavMenu] = useState(false);
    const navigate = useNavigate();

    // Logout function
    function logout() {
        localStorage.removeItem("chatHistory");
        localStorage.removeItem("ReplychatHistory");
        localStorage.removeItem("token");
        navigate("/", { replace: true });
    }

    function navReviews(){
        navigate("/reviews",{state:{username}});
    }

    function navCalendar(){
        navigate("/calendar",{state:{username}});
    }

    function navHome(){
        navigate("/home");
    }

    return (
        <nav className="navbar">
            <div className="logo">
            <FaRegCompass/>
            <span>Pixida</span>
            </div>
            <span className="welcome_span">{username}</span>
            <div className="menu_dropdown" onMouseEnter={() => SetNavMenu(true)}
            onMouseLeave={() => SetNavMenu(false)}>
                <button className={`nav_btn ${nav_menu ? "open" : ""}`} aria-label="menu_dropdown" >
                <FaBars />
                </button>
                {nav_menu &&(
                <div className="menu_items" onMouseEnter={() => SetNavMenu(true)}>
                    {page !=="home" &&(
                    <>
                    <button className="Home-btn" onClick={navHome}>Home</button> 
                    <div className="menu-divider" />
                    </>)
                    }
                    {page !=="calendar" &&(
                    <>
                    <button className="calendar-btn" onClick={()=>navCalendar(username)}>Calendar</button>
                    <div className="menu-divider" />
                    </>)}
        
                    {page !== "reviews" &&( 
                    <>
                    <button className="reviews-btn" onClick={() => navReviews(username)}>Reviews</button> 
                    <div className="menu-divider" />
                    </>)
                    }
                    <button className="logout-btn" onClick={logout}>Logout</button>
                </div>
                )}
            </div>
                
        </nav>
);}