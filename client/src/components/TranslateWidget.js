import { useState, useEffect } from "react";
import { LANGUAGES } from "./constants.js";

const MAX_CHARS = 300;

export default function TranslateWidget({ open, onClose }){
    const [inputLang, setInputLang] = useState("en");
    const [outputLang, setOutputLang] = useState("el");
    const [translateOutput, SetTranslateOutput] = useState("");
    const [translate_text, setTranslate_Text] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setError("");
        if (!translate_text.trim()){
          SetTranslateOutput("");
          setLoading(false);
          return;
        }

        // A slower, older request must not overwrite a newer one
        let current = true;
        setLoading(true);
        const timer = setTimeout(async () => {
          try {
            const params = new URLSearchParams({ q: translate_text, langpair: `${inputLang}|${outputLang}` });
            const res = await fetch(`https://api.mymemory.translated.net/get?${params}`, { signal: AbortSignal.timeout(10000) });
            const data = await res.json();
            // MyMemory can report an error inside a 200 response
            if (!res.ok || Number(data.responseStatus) !== 200) throw new Error("Translate error");
            if (current) SetTranslateOutput(data.responseData.translatedText);
          } catch {
            if (current) { SetTranslateOutput(""); setError("Translation is unavailable right now. Try again in a moment."); }
          } finally {
            if (current) setLoading(false);
          }
        },600);
        return () => { current = false; clearTimeout(timer); };
      },[translate_text,inputLang,outputLang]);

      function reverseLanguage(){
        setTranslate_Text(translateOutput);
        SetTranslateOutput(translate_text);
        setOutputLang(inputLang);
        setInputLang(outputLang);
      }

      // Start fresh each time the panel opens
      useEffect(() => {
        if (!open) { SetTranslateOutput(""); setTranslate_Text(""); }
      },[open]);

    return(
    <>
            {open &&
            (<div className="translate" role="dialog" aria-label="Translator">
                <div className="upper_panel">
                  <span className="title">Translator</span>
                  <button className="exit_assistant" aria-label="Close translator" onClick={onClose}>&#10005;</button>
                </div>
                <div className="translate_langs">
                    <select aria-label="Translate from" value={inputLang} onChange={(e) => setInputLang(e.target.value)}>
                    {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                    </select>
                    <button
                      className="reverse_language"
                      aria-label="Swap languages"
                      onClick={reverseLanguage}
                      disabled={loading || Boolean(error)}
                    >{"⇄"}</button>
                    <select aria-label="Translate to" value={outputLang} onChange={(e) => setOutputLang(e.target.value)}>
                    {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                    </select>
                </div>
                <div className="translate_panes">
                    <div className="translate_source">
                      <textarea
                        className="translate_input"
                        aria-label="Text to translate"
                        placeholder="Type or paste text"
                        maxLength={MAX_CHARS}
                        autoFocus
                        value={translate_text}
                        onChange={(e) => setTranslate_Text(e.target.value)}
                      />
                      <span className="translate_count">{translate_text.length}/{MAX_CHARS}</span>
                    </div>
                    <output className={`translated_text${loading ? " pending" : ""}`} aria-live="polite">
                      {error
                        ? <span className="translate_error">{error}</span>
                        : translateOutput || <span className="translate_hint">{loading ? "Translating…" : "Translation appears here"}</span>}
                    </output>
                </div>
            </div>)}
        </>
    );}
