"use client";

import { FormEvent, TouchEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Clock3, Pause, Play, RotateCcw, Send, Sparkles } from "lucide-react";
import { exams, newsSamples, quizQuestions } from "./data";

export function ExamExplorer() {
  const [selected, setSelected] = useState<(typeof exams)[number]["id"]>("upsc");
  const exam = exams.find((item) => item.id === selected) ?? exams[0];
  return <><div className="exam-grid" role="group" aria-label="Choose an exam">
    {exams.map((item, index) => <button key={item.id} type="button" className={`exam-card ${item.tone} ${selected === item.id ? "selected" : ""}`} onClick={() => setSelected(item.id)} aria-pressed={selected === item.id}><span className="exam-number">0{index + 1}</span><span className="exam-symbol" aria-hidden="true">{item.short.slice(0, 1)}</span><strong>{item.title}</strong><span className="exam-topics">{item.topics}</span><span className="exam-arrow"><ArrowRight size={17} /></span></button>)}
  </div><div className="exam-detail" aria-live="polite"><span><strong>{exam.title}</strong><span>{exam.detail}</span></span><Link href="/login" className="inline-link">Start with {exam.short} <ArrowRight size={16} /></Link></div></>;
}

export function DailyQuiz() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = quizQuestions[index];
  function choose(option: number) {
    if (answer !== null) return;
    setAnswer(option);
    if (option === question.correct) setScore((current) => current + 1);
  }
  function next() {
    if (index === quizQuestions.length - 1) { setFinished(true); return; }
    setIndex((current) => current + 1); setAnswer(null);
  }
  function restart() { setIndex(0); setAnswer(null); setScore(0); setFinished(false); }
  return <div className="quiz-card">
    <div className="quiz-top"><span>DAILY CHALLENGE <span className="demo-tag">SAMPLE QUIZ</span></span><span>{finished ? "COMPLETE" : `0${index + 1} / 0${quizQuestions.length}`}</span></div>
    {finished ? <div className="quiz-complete"><span className="quiz-result-icon"><Sparkles size={28} /></span><h3>Nice work!</h3><p>You answered {score} of {quizQuestions.length} sample questions correctly.</p><button type="button" className="button primary" onClick={restart}><RotateCcw size={16} /> Try again</button></div> : <><div className="quiz-progress"><span style={{ width: `${((index + 1) / quizQuestions.length) * 100}%` }} /></div><h3>{question.question}</h3><div className="quiz-options">{question.answers.map((option, optionIndex) => <button key={option} type="button" onClick={() => choose(optionIndex)} disabled={answer !== null} className={`quiz-option ${answer !== null && optionIndex === question.correct ? "correct" : ""} ${answer === optionIndex && optionIndex !== question.correct ? "wrong" : ""}`}><span>{String.fromCharCode(65 + optionIndex)}</span>{option}{answer !== null && optionIndex === question.correct && <Check size={17} />}</button>)}</div>{answer !== null && <div className="quiz-feedback" role="status"><strong>{answer === question.correct ? "Correct answer." : "Good try."}</strong> {question.explanation}</div>}<div className="quiz-bottom"><span>Earn XP by making practice a habit.</span><button className="button primary" type="button" disabled={answer === null} onClick={next}>{index === quizQuestions.length - 1 ? "See result" : "Next question"} <ArrowRight size={16} /></button></div></>}
  </div>;
}

export function NewsCarousel() {
  const [index, setIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  function move(direction: -1 | 1) { setIndex((current) => (current + direction + newsSamples.length) % newsSamples.length); }
  function onTouchEnd(event: TouchEvent) {
    if (touchStart === null) return;
    const delta = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(delta) > 40) move(delta < 0 ? 1 : -1);
    setTouchStart(null);
  }
  return <div className="news-layout"><div className="news-stage" onTouchStart={(event) => setTouchStart(event.touches[0].clientX)} onTouchEnd={onTouchEnd}><article className={`news-card ${newsSamples[index].tone}`} aria-live="polite"><div className="news-card-top"><span>UPSC WALA / READING PRACTICE</span><span>{newsSamples[index].icon} / 04</span></div><div className="news-card-symbol" aria-hidden="true">{newsSamples[index].icon}</div><div><span className="news-category">{newsSamples[index].category}</span><h3>{newsSamples[index].title}</h3><p>{newsSamples[index].summary}</p></div></article><div className="news-controls"><div className="news-dots" aria-label="Card position">{newsSamples.map((item, dotIndex) => <button type="button" key={item.icon} onClick={() => setIndex(dotIndex)} className={index === dotIndex ? "active" : ""} aria-label={`Show card ${dotIndex + 1}`} aria-current={index === dotIndex ? "true" : undefined} />)}</div><div><button type="button" className="round-control" onClick={() => move(-1)} aria-label="Previous card"><ArrowLeft size={19} /></button><button type="button" className="round-control" onClick={() => move(1)} aria-label="Next card"><ArrowRight size={19} /></button></div></div></div><div className="news-explainer"><span className="eyebrow">A BETTER WAY TO KEEP UP</span><h3>From headlines<br />to helpful notes.</h3><p>Swipe through short, focused cards. The examples here show how a current affairs feed could turn information into useful revision.</p><div className="preview-note">Preview content · Live news is not connected yet</div></div></div>;
}

const buddySamples = {
  en: [
    { prompt: "What is federalism?", answer: "Federalism shares power between a central government and regional governments. In India, the Constitution divides responsibilities through the Union, State and Concurrent Lists." },
    { prompt: "How should I revise polity?", answer: "Try short daily recall sessions: read one concept, close the book, explain it aloud, then solve a few questions and review mistakes." },
  ],
  hi: [
    { prompt: "संघवाद क्या है?", answer: "संघवाद में सत्ता केंद्र और राज्यों के बीच बाँटी जाती है। भारत में संविधान की संघ, राज्य और समवर्ती सूचियाँ विषयों का बँटवारा करती हैं।" },
    { prompt: "राजव्यवस्था कैसे दोहराएँ?", answer: "रोज़ एक छोटा विषय पढ़ें, फिर बिना देखे समझाएँ, कुछ प्रश्न हल करें और गलतियों को दोहराएँ।" },
  ],
} as const;

export function StudyBuddyPreview() {
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState("");
  function ask(value: string) {
    setQuestion(value);
    const sample = buddySamples[language].find((item) => item.prompt.toLowerCase() === value.trim().toLowerCase());
    setReply(sample?.answer ?? (language === "hi" ? "यह अभी एक डेमो है। उत्तर देखने के लिए नीचे दिया गया उदाहरण प्रश्न चुनें।" : "This is a preview. Choose a sample question below to see a worked answer."));
  }
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (question.trim()) ask(question); }
  return <div className="buddy-panel"><div className="buddy-head"><div className="buddy-identity"><span className="buddy-avatar"><Sparkles size={20} /></span><div><strong>AI Study Buddy</strong><span>Example answers</span></div></div><div className="language-toggle" role="group" aria-label="Answer language"><button type="button" className={language === "en" ? "active" : ""} onClick={() => { setLanguage("en"); setQuestion(""); setReply(""); }}>English</button><button type="button" className={language === "hi" ? "active" : ""} onClick={() => { setLanguage("hi"); setQuestion(""); setReply(""); }}>हिंदी</button></div></div><div className="buddy-chat"><div className="buddy-greeting">{language === "hi" ? "नमस्ते! कोई उदाहरण प्रश्न चुनें।" : "Hi! Pick a sample question and see how a clear explanation could look."}</div>{reply && <><div className="buddy-question">{question}</div><div className="buddy-answer" role="status">{reply}</div></>}</div><div className="buddy-prompts">{buddySamples[language].map((item) => <button key={item.prompt} type="button" onClick={() => ask(item.prompt)}>{item.prompt} <ChevronRight size={15} /></button>)}</div><form className="buddy-form" onSubmit={submit}><label className="sr-only" htmlFor="buddy-question">Ask a study question</label><input id="buddy-question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={language === "hi" ? "अपना सवाल लिखें..." : "Ask a study question..."} maxLength={240} /><button type="submit" aria-label="Ask question"><Send size={18} /></button></form><p className="buddy-disclaimer">Interactive preview with sample answers. Live AI responses are coming later.</p></div>;
}

export function FocusRoomPreview() {
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const active = running && seconds > 0;
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setSeconds((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return <div className="focus-room"><div className="focus-room-top"><div><span className="eyebrow">PERSONAL FOCUS ROOM</span><h3>Show up for the next 25 minutes.</h3><p>A quiet space to begin one focused study block. Shared rooms are in the works.</p></div><span className="room-people" aria-hidden="true"><span>A</span><span>R</span><span>+</span></span></div><div className="focus-clock"><Clock3 size={22} /><strong role="timer">{time}</strong><span>{seconds === 0 ? "SESSION COMPLETE" : active ? "FOCUS IN PROGRESS" : "READY WHEN YOU ARE"}</span></div><div className="focus-actions"><button type="button" className="button primary" onClick={() => setRunning((value) => !value)} disabled={seconds === 0}>{active ? <><Pause size={17} /> Pause session</> : <><Play size={17} /> {seconds === 25 * 60 ? "Start focus session" : "Resume session"}</>}</button><button type="button" className="button secondary" onClick={() => { setRunning(false); setSeconds(25 * 60); }}><RotateCcw size={16} /> Reset</button></div></div>;
}
