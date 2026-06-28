import React,{ useState, useEffect,useRef} from "react";
import { BsRobot } from "react-icons/bs";


export default function AiWidget() {
    const [openAssistant, SetOpenAssistant] = useState(false);
    const messagesEnd = useRef(null);
    const [Msg,setMsg] = useState("");
    
    // history of user messages saved on local storage(Initial state)
    const [history,setHistory] = useState(() => {
      return JSON.parse(localStorage.getItem("chatHistory") || "[]");
    });
    
    // history of ai replies saved on local storage(Initial state)
    const [replyhistory,setReplyHistory] = useState(() => {
      return JSON.parse(localStorage.getItem("ReplychatHistory") || "[]");
    });
    
    // History is updated,save it 
    useEffect(() => {
      localStorage.setItem("chatHistory",JSON.stringify(history));
    },[history]);

    // Reply History is updated,save it 
    useEffect(() => {
      localStorage.setItem("ReplychatHistory",JSON.stringify(replyhistory));
    },[replyhistory]);

    // scroll down after each message
    useEffect(() => {
      messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
    },[history,replyhistory]);

    useEffect(() => {
      if (openAssistant) {
        messagesEnd.current?.scrollIntoView({ behavior: "instant" });
      }
    },[openAssistant]);
    
    // Sends the message to our ai agent
    async function sendMessage() {
      if (!Msg.trim()) return;
      const userText = Msg;
      setMsg("");
      setHistory(h => [...h, { text: userText}]);

      try {
        const token = localStorage.getItem("token");
        const ai_res = await fetch(`/api/AIassistant/chat`, {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              message: userText,
              history: history.map((h, i) => ({
                userText: h.text,
                aiText: replyhistory[i]?.text,
              })),
            }),
        });

        // Token has expired,return to main page
        if (ai_res.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/";
            return;
        }

        // Error with the response
        if(!ai_res.ok){
          let errorText = "Error contacting AI.";
          setReplyHistory(h => [...h, { text: errorText }]);
          return;
        }

        const data = await ai_res.json();
        setReplyHistory(h => [...h,{ text: data }]);
        setMsg("");
      }catch (err) {
        console.log(err);
        setReplyHistory(h => [...h,{ text: "Error contacting AI." }]);
      } 
    }

  return (
    <div className="Assistant-div">
      <button className="assistant_btn" aria-label="Open AI assistant" onClick={() => {setMsg("");SetOpenAssistant(!openAssistant);}}>
      <BsRobot className="robot"/>
      </button>
      {openAssistant && (
        <div className="assistant_chat">
         
          <div className="upper_panel">
            <span className="title">Travel Assistant</span>
            <button className="exit_assistant" aria-label="Close assistant" onClick={() => SetOpenAssistant(false)}> &#10006;</button>
          </div>
          <div className="messages">           
            {history.length === 0 && (
              <div className="messages_empty">Ask me anything about your trip!</div>
            )}
            <div className="messages_total">
              {history.map((userMsg,i) => (
                <React.Fragment key={i}>
                  <div className="user-msg">{userMsg.text}</div>
                  {replyhistory[i] && <div className="reply-msg">{replyhistory[i].text}</div>}
                  </React.Fragment>
              ))}
              <div ref={messagesEnd} />
              </div>
          </div>
          <div className="lower_panel">
            <input
              className="assistant_input"
              placeholder="Ask something..."
              value = {Msg}
              onChange={(e)=> setMsg(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              
            />
            <button className="chat_btn" onClick={sendMessage}  disabled={!Msg.trim()}>
              <span style={{ transform: "translateY(2px)" }}>&crarr;</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
