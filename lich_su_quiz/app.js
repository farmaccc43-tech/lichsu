const $=id=>document.getElementById(id);
let questions=[],answers={},index=0,lastConfig=null,finished=false;
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
function makeQuiz(){
 const mcPool=DATA.mc;
 const tfPool=DATA.tf;
 const selected=[];
 shuffle(mcPool).forEach(q=>selected.push({...q,type:'mc',options:shuffle(Object.entries(q.options)).reduce((o,[k,v])=>(o[k]=v,o),{})}));
 shuffle(tfPool).forEach(q=>selected.push({...q,type:'tf',statements:shuffle(q.statements)}));
 questions=shuffle(selected);
 if(!questions.length){alert('Chưa có dữ liệu câu hỏi để luyện tập.');return;}
 answers={};index=0;finished=false;lastConfig={mode:'mix',source:'all'};
 $('home').classList.add('hidden');$('result').classList.add('hidden');$('quiz').classList.remove('hidden');
 $('quizTitle').textContent='Bài ôn tập ngẫu nhiên';
 $('quizSub').textContent=`${questions.length} câu / nhóm câu được trộn từ tất cả tài liệu`;
 render();$('quiz').scrollIntoView({behavior:'smooth',block:'start'});
}
function render(){
 const q=questions[index];$('counter').textContent=`${String(index+1).padStart(2,'0')} / ${String(questions.length).padStart(2,'0')}`;
 $('progress').style.width=((index+1)/questions.length*100)+'%';
 $('answeredCount').textContent=`Đã trả lời ${Object.keys(answers).length} / ${questions.length} câu`;
 $('prevBtn').disabled=index===0;$('prevBtn').style.opacity=index===0?.4:1;
 $('nextBtn').classList.toggle('hidden',index===questions.length-1);$('submitBtn').classList.toggle('hidden',index!==questions.length-1);
 const area=$('questionArea');
 if(q.type==='mc'){
  area.innerHTML=`<div class="question-meta"><span class="tag">TRẮC NGHIỆM</span><span class="tag">${esc(q.source)}</span></div><h3 class="question-text">Câu ${q.n}. ${esc(q.q)}</h3><div class="options">${Object.entries(q.options).map(([k,v])=>`<button class="option ${answers[q.id]===k?'selected':''}" data-key="${k}"><span class="option-key">${k}</span><span>${esc(v)}</span></button>`).join('')}</div>`;
  area.querySelectorAll('.option').forEach(b=>b.onclick=()=>{answers[q.id]=b.dataset.key;render()});
 }else{
  area.innerHTML=`<div class="question-meta"><span class="tag">ĐÚNG / SAI</span><span class="tag">ĐỀ ÔN TẬP HKI KHỐI 11</span></div><h3 class="question-text">${esc(q.title)}. Chọn Đúng hoặc Sai cho từng nhận định.</h3><div class="tf-list">${q.statements.map((s,i)=>`<div class="tf-item"><p>${esc(s.text)}</p><div class="tf-buttons"><button data-i="${i}" data-v="true" class="${answers[q.id]?.[s.text]===true?'selected true':''}">Đúng</button><button data-i="${i}" data-v="false" class="${answers[q.id]?.[s.text]===false?'selected false':''}">Sai</button></div></div>`).join('')}</div>`;
  area.querySelectorAll('.tf-buttons button').forEach(b=>b.onclick=()=>{answers[q.id]??={};answers[q.id][q.statements[+b.dataset.i].text]=b.dataset.v==='true';render()});
 }
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function grade(){
 let correct=0,total=0,review=[];
 questions.forEach(q=>{
  if(q.type==='mc'){total++;let ok=answers[q.id]===q.answer;if(ok)correct++;review.push({q,ok,detail:`Bạn chọn: ${answers[q.id]||'Chưa trả lời'} · Đáp án: ${q.answer}`,note:q.keyType})}
  else q.statements.forEach(s=>{total++;let chosen=answers[q.id]?.[s.text];let ok=chosen===s.answer;if(ok)correct++;review.push({q,ok,detail:`${s.text} — Bạn chọn: ${chosen===undefined?'Chưa trả lời':chosen?'Đúng':'Sai'} · Đáp án: ${s.answer?'Đúng':'Sai'}`})})
 });
 const pct=Math.round(correct/total*100);$('score').textContent=pct+'%';$('scoreRing').style.setProperty('--score',pct+'%');$('correctNum').textContent=correct;$('wrongNum').textContent=total-correct;$('totalNum').textContent=total;
 $('quiz').classList.add('hidden');$('result').classList.remove('hidden');$('reviewList').classList.add('hidden');$('reviewBtn').textContent='Xem lại đáp án';
 $('reviewList').innerHTML=review.map((r,i)=>`<article class="review-item"><h4>${i+1}. ${r.q.type==='mc'?esc(r.q.q):esc(r.q.title)}</h4><p class="${r.ok?'right':'wrong'}">${r.ok?'✓ Chính xác':'✕ Chưa chính xác'} · ${esc(r.detail)}</p>${r.note?`<p>${esc(r.note)}</p>`:''}</article>`).join('');
 $('result').scrollIntoView({behavior:'smooth'});
}
$('startBtn').onclick=makeQuiz;$('prevBtn').onclick=()=>{if(index>0){index--;render()}};$('nextBtn').onclick=()=>{if(index<questions.length-1){index++;render()}};
$('submitBtn').onclick=()=>{if(confirm('Bạn chắc chắn muốn nộp bài và xem kết quả?'))grade()};
$('quitBtn').onclick=()=>{if(confirm('Thoát bài làm hiện tại? Tiến độ lượt này sẽ không được lưu.')){$('quiz').classList.add('hidden');$('home').classList.remove('hidden')}};
$('retryBtn').onclick=()=>{makeQuiz()};$('homeBtn').onclick=()=>{$('result').classList.add('hidden');$('home').classList.remove('hidden');window.scrollTo({top:0,behavior:'smooth'})};
$('reviewBtn').onclick=()=>{$('reviewList').classList.toggle('hidden');$('reviewBtn').textContent=$('reviewList').classList.contains('hidden')?'Xem lại đáp án':'Ẩn đáp án'};
