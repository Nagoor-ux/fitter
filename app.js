const $=s=>document.querySelector(s);
let currentPractice=0, mock=[], mockIndex=0, mockAnswers={}, mockTimer=null, mockSeconds=90*60;
const topics=[...new Set(QUESTIONS.map(x=>x.topic))];

function showView(id){
 document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
 $("#"+id).classList.add("active");
 if(id==="home") renderHome();
 if(id==="practice") renderPractice();
 if(id==="mock" && !mock.length) startMock();
 if(id==="syllabus") renderSyllabus();
 window.scrollTo({top:0,behavior:"smooth"});
}
function getStats(){return JSON.parse(localStorage.getItem("fitterStats")||'{"best":0,"tests":0,"answered":0,"bookmarks":[]}')}
function saveStats(s){localStorage.setItem("fitterStats",JSON.stringify(s))}
function renderHome(){
 const s=getStats(); $("#bestScore").textContent=s.best+"%"; $("#testsTaken").textContent=s.tests;
 $("#answeredCount").textContent=s.answered; $("#bookmarkedCount").textContent=s.bookmarks.length;
 $("#topicCards").innerHTML=topics.map(t=>`<div class="topic"><h3>${t}</h3><p>${QUESTIONS.filter(q=>q.topic===t).length} practice questions</p></div>`).join("");
}
function renderSyllabus(){
 $("#syllabusBox").innerHTML=topics.map(t=>`<div class="topic"><h3>${t}</h3><p>Practice concepts, terminology, tools, measurements and workshop applications related to ${t.toLowerCase()}.</p></div>`).join("");
}
function populateTopic(){
 $("#practiceTopic").innerHTML='<option value="all">All topics</option>'+topics.map(t=>`<option>${t}</option>`).join("");
}
function renderPractice(){
 populateTopic();
 const topic=$("#practiceTopic").value||"all";
 const arr=topic==="all"?QUESTIONS:QUESTIONS.filter(q=>q.topic===topic);
 $("#practiceBox").innerHTML=arr.map((q,i)=>questionHTML(q,i,"practice")).join("");
 arr.forEach((q,i)=>restorePractice(q,i));
}
function questionHTML(q,i,mode){
 const key=mode+"-"+QUESTIONS.indexOf(q);
 return `<article class="question-card" id="${key}">
 <div class="qtop"><span>${q.topic}</span><button class="bookmark" onclick="toggleBookmark(${QUESTIONS.indexOf(q)})">🔖</button></div>
 <div class="question">${i+1}. ${q.q}</div>
 <div class="options">${q.o.map((x,j)=>`<button class="option" onclick="${mode==='practice'?`answerPractice(${QUESTIONS.indexOf(q)},${j})`:`answerMock(${i},${j})`}">${String.fromCharCode(65+j)}. ${x}</button>`).join("")}</div>
 <div class="explanation" style="display:none"></div></article>`;
}
function answerPractice(qi,oi){
 const q=QUESTIONS[qi], card=$("#practice-"+qi); if(card.dataset.done)return; card.dataset.done="1";
 card.querySelectorAll(".option")[q.a].classList.add("correct");
 if(oi!==q.a)card.querySelectorAll(".option")[oi].classList.add("wrong");
 card.querySelector(".explanation").textContent=q.e; card.querySelector(".explanation").style.display="block";
 const s=getStats(); s.answered++; saveStats(s); renderHome();
}
function restorePractice(){ }
$("#practiceTopic").addEventListener("change",renderPractice);
function toggleBookmark(qi){
 const s=getStats(), i=s.bookmarks.indexOf(qi);
 if(i>=0)s.bookmarks.splice(i,1);else s.bookmarks.push(qi); saveStats(s); renderHome();
}
function startMock(){
 mock=[...QUESTIONS].sort(()=>Math.random()-.5).slice(0,20); mockIndex=0;mockAnswers={};mockSeconds=90*60;
 clearInterval(mockTimer);mockTimer=setInterval(()=>{mockSeconds--;updateTimer();if(mockSeconds<=0)finishMock()},1000);
 renderMock();
}
function updateTimer(){const el=$("#timer");if(el){const m=Math.floor(mockSeconds/60),s=mockSeconds%60;el.textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`}}
function renderMock(){
 const q=mock[mockIndex]; if(!q)return;
 $("#mockBox").innerHTML=`<div class="mock-controls"><b>Question ${mockIndex+1} of ${mock.length}</b><span class="timer" id="timer">90:00</span></div>
 <div class="progress"><i style="width:${(mockIndex/mock.length)*100}%"></i></div>
 ${questionHTML(q,mockIndex,"mock")}
 <div class="actions" style="margin-top:14px"><button class="secondary" ${mockIndex===0?"disabled":""} onclick="prevMock()">Previous</button>
 <button class="primary" onclick="${mockIndex===mock.length-1?"finishMock()":"nextMock()"}">${mockIndex===mock.length-1?"Submit Test":"Next"}</button></div>`;
 updateTimer();
 const chosen=mockAnswers[mockIndex];if(chosen!==undefined)$("#mock-"+QUESTIONS.indexOf(q)).querySelectorAll(".option")[chosen].classList.add("selected");
}
function answerMock(i,oi){mockAnswers[i]=oi;renderMock()}
function nextMock(){if(mockIndex<mock.length-1){mockIndex++;renderMock()}}
function prevMock(){if(mockIndex>0){mockIndex--;renderMock()}}
function finishMock(){
 clearInterval(mockTimer);
 let correct=0,wrong=0,unanswered=0;
 mock.forEach((q,i)=>{if(mockAnswers[i]===undefined)unanswered++;else if(mockAnswers[i]===q.a)correct++;else wrong++});
 const score=correct-(wrong*.33), pct=Math.max(0,score/mock.length*100);
 const s=getStats();s.tests++;s.best=Math.max(s.best,Math.round(pct));s.answered+=mock.length-unanswered;saveStats(s);
 $("#resultsBox").innerHTML=`<div class="result-card"><h2>Mock Test Result</h2><div class="score">${Math.max(0,score).toFixed(2)}/20</div><p>${Math.round(pct)}% score</p>
 <div class="result-grid"><div><b>${correct}</b>Correct</div><div><b>${wrong}</b>Wrong</div><div><b>${unanswered}</b>Unanswered</div></div>
 <p>Scoring used here: +1 for correct and −0.33 for wrong. This is a practice setting; verify the latest recruitment notification.</p>
 <button class="primary" onclick="startMock();showView('mock')">Try Again</button>
 <button class="secondary" onclick="showView('practice')">Practice More</button></div>`;
 showView("results");
}
$("#themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("dark",document.body.classList.contains("dark"))};
if(localStorage.getItem("dark")==="true")document.body.classList.add("dark");
renderHome();populateTopic();
