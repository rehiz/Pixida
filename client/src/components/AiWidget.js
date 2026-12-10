import React,{ useState, useEffect,useRef} from "react";


export default function AiWidget({ open, onClose }) {
    const messagesEnd = useRef(null);
    const [Msg,setMsg] = useState("");
    // Replies are paired with questions by position, so only one question may be in flight
    const [waiting, setWaiting] = useState(false);
    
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
    },[history,replyhistory,waiting]);

    useEffect(() => {
      if (open) {
        messagesEnd.current?.scrollIntoView({ behavior: "instant" });
      }
    },[open]);
    
    // Sends the message to our ai agent
    async function sendMessage() {
      if (!Msg.trim() || waiting) return;
      const userText = Msg;
      setMsg("");
      setWaiting(true);
      setHistory(h => [...h, { text: userText}]);

      try {
        const ai_res = await fetch(`/api/AIassistant/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: userText }),
        });

        // Token has expired,return to main page
        if (ai_res.status === 401) {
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
      }catch (err) {
        console.log(err);
        setReplyHistory(h => [...h,{ text: "Error contacting AI." }]);
      } finally {
        setWaiting(false);
      }
    }

  return (
    <>
      {open && (
        <div className="assistant_chat" role="dialog" aria-label="Travel assistant">
         
          <div className="upper_panel">
            <span className="title">Travel Assistant</span>
            <button className="exit_assistant" aria-label="Close assistant" onClick={onClose}>&#10005;</button>
          </div>
          <div className="messages" aria-live="polite">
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
              {waiting && <div className="reply-msg thinking">Thinking…</div>}
              <div ref={messagesEnd} />
              </div>
          </div>
          <div className="lower_panel">
            <input
              className="assistant_input"
              placeholder="Ask about your trip"
              aria-label="Message the travel assistant"
              maxLength={1000}
              value = {Msg}
              onChange={(e)=> setMsg(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && sendMessage()}
              
            />
            <button className="chat_btn" aria-label="Send" onClick={sendMessage} disabled={!Msg.trim() || waiting}>
              <span aria-hidden="true">&crarr;</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
