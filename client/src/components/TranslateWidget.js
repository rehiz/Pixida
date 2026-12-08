import { useState, useEffect } from "react";
import { LANGUAGES } from "./constants.js";
import { MdTranslate } from "react-icons/md";

export default function TranslateWidget(){
    const [translateMenu, SetTranslateMenu] = useState(false);
    const [inputLang, setInputLang] = useState("en");
    const [outputLang, setOutputLang] = useState("el");
    const [translateOutput, SetTranslateOutput] = useState("");
    const [translate_text, setTranslate_Text] = useState("");


    
    useEffect(() => {
        if (!translate_text.trim()){
          SetTranslateOutput("");
          return;
        }
        if(translate_text.length > 300){
          SetTranslateOutput("Input has too many characters");
          return;
        }
    
        const timer = setTimeout(async () => {
          try {
            const params = new URLSearchParams({ q: translate_text, langpair: `${inputLang}|${outputLang}` });
            const res = await fetch(`https://api.mymemory.translated.net/get?${params}`, { signal: AbortSignal.timeout(10000) });
            const data = await res.json();
            // MyMemory can report an error inside a 200 response
            if (!res.ok || Number(data.responseStatus) !== 200) throw new Error("Translate error");
            SetTranslateOutput(data.responseData.translatedText);
          } catch {
            SetTranslateOutput("Translation is unavailable right now");
          }
        },600);
        return () => clearTimeout(timer);
      },[translate_text,inputLang,outputLang]);

      function reverseLanguage(){
        setTranslate_Text(translateOutput);
        SetTranslateOutput(translate_text);
        setOutputLang(inputLang);
        setInputLang(outputLang);
      }

    return(
    <div className="translate-menu">
            <button className="translate_btn" aria-label="Open translator" onClick={()=>{SetTranslateMenu(!translateMenu);SetTranslateOutput("");setTranslate_Text("");}}><MdTranslate/> </button>
            {translateMenu && 
            (<div className="translate" >
                <div className="upper_panel">
                  <span className="title">Translator</span>
                  <button
                    className="exit_assistant"
                    aria-label="Close translator"
                    onClick={() => {
                      SetTranslateMenu(false);
                      SetTranslateOutput("");
                      setTranslate_Text("");
                    }}
                  >
                    &#10006;
                  </button>
                </div>
                <div className="upper_translate_panel">
                <div className="left_translate_side">
                    <select id="input_lang" value={inputLang} onChange={(e) => setInputLang(e.target.value)}>
                    {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                    </select>
                    <textarea id="t_text" name="t_text" className="translate_input"  value={translate_text} onChange={(e) => setTranslate_Text(e.target.value)}/>             
                </div>
                <button className="reverse_language" onClick={() => reverseLanguage()}>{"\u21C4"}</button>
                <div className="right_translate_side">
                    <select id="output_lang" value={outputLang} onChange={(e) => setOutputLang(e.target.value)}>
                    {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                    </select>
                    <span className="translated_text" >{translateOutput}</span>
                </div>
                </div>
            </div>)}
        </div>
    );}