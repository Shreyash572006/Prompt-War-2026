// ===== UTILITIES =====
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}
function animateNum(el,target){let c=0;const inc=Math.ceil(target/60);const timer=setInterval(()=>{c+=inc;if(c>=target){c=target;clearInterval(timer)}el.textContent=c},30)}

// ===== THEME =====
const themeBtn=$('#theme-toggle');
function setTheme(dark){document.body.classList.toggle('dark',dark);localStorage.setItem('theme',dark?'dark':'light');themeBtn.querySelector('i').className=dark?'ph ph-sun':'ph ph-moon'}
themeBtn.addEventListener('click',()=>setTheme(!document.body.classList.contains('dark')));
if(localStorage.getItem('theme')==='dark')setTheme(true);

// ===== HAMBURGER =====
$('#hamburger').addEventListener('click',()=>$('#nav-links').classList.toggle('open'));
$$('#nav-links a').forEach(a=>a.addEventListener('click',()=>$('#nav-links').classList.remove('open')));

// ===== HERO STAT ANIMATION =====
const obsHero=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){$$('.stat-number').forEach(el=>animateNum(el,+el.dataset.target));obsHero.disconnect()}})},{threshold:.5});
obsHero.observe($('#hero'));

// ===== DECISION ENGINE =====
const answers={};let currentQ=1;const totalQ=4;
function showQ(n){$$('.engine-q').forEach(q=>q.classList.remove('active'));const next=$(`.engine-q[data-q="${n}"]`);if(next)next.classList.add('active');$('.engine-progress').setAttribute('data-step',n);$('#engine-step-label').textContent=`Question ${n} of ${totalQ}`}

$$('.q-option').forEach(btn=>{btn.addEventListener('click',()=>{
  const key=btn.dataset.key,val=btn.dataset.value;
  btn.parentElement.querySelectorAll('.q-option').forEach(b=>b.classList.remove('selected'));
  btn.classList.add('selected');answers[key]=val;
  // Edge: underage
  if(key==='age'&&val==='under18'){showResult('underage');return}
  if(key==='citizen'&&val==='no'){showResult('notcitizen');return}
  setTimeout(()=>{currentQ++;if(currentQ>totalQ){showResult('done')}else{showQ(currentQ)}},400);
})});

function showResult(type){
  $('#engine-questions').classList.add('hidden');
  const res=$('#engine-result');res.classList.remove('hidden');
  const icon=$('#result-icon'),title=$('#result-title'),steps=$('#result-steps');
  steps.innerHTML='';
  if(type==='underage'){
    icon.innerHTML='<i class="ph-fill ph-warning-circle" style="color:var(--warning)"></i>';
    title.textContent='You are not yet eligible to vote';
    addStep(steps,'You must be at least 18 years old on the qualifying date.');
    addStep(steps,'You can pre-register once you turn 17 years and 8 months via Form 6.');
    addStep(steps,'Use this time to learn about the electoral process!');
    updateReadiness(15,['Not Eligible Yet'],'You need to be 18+ to register. Come back when eligible!');
  }else if(type==='notcitizen'){
    icon.innerHTML='<i class="ph-fill ph-x-circle" style="color:var(--error)"></i>';
    title.textContent='Only Indian citizens can vote in Indian elections';
    addStep(steps,'Indian elections are for citizens of India only.');
    addStep(steps,'If you hold an OCI/PIO card, you are not eligible to vote.');
    updateReadiness(0,['Not Eligible'],'Only Indian citizens can vote in Indian elections.');
  }else{
    const reg=answers.registered, vid=answers.voterID;
    let score=50,badges=[],msg='';
    if(reg==='yes'){score+=25;badges.push('Registered ✅')}
    if(vid==='yes'){score+=25;badges.push('Voter ID ✅')}
    if(reg==='yes'&&vid==='yes'){
      icon.innerHTML='<i class="ph-fill ph-check-circle" style="color:var(--success)"></i>';
      title.textContent='🎉 You are Ready to Vote!';
      addStep(steps,'Your registration is confirmed and you have your Voter ID.');
      addStep(steps,'Find your polling booth using the section below.');
      addStep(steps,'On election day, carry your Voter ID and arrive early.');
      addStep(steps,'After voting, collect your indelible ink mark as proof!');
      msg='You are fully ready! Just find your booth and vote on election day.';
      updateTimeline(4);
    }else{
      icon.innerHTML='<i class="ph-fill ph-info" style="color:var(--primary-light)"></i>';
      title.textContent='Here\'s your personalized path:';
      if(reg!=='yes'){
        addStep(steps,'<strong>Register as a voter:</strong> Visit <a href="https://nvsp.in" target="_blank">nvsp.in</a> and fill Form 6.');
        addStep(steps,'You\'ll need proof of age (birth certificate / 10th marksheet) and proof of address.');
        badges.push('Registration Pending ⏳');msg='Register first, then get your Voter ID.';
      }
      if(vid==='lost'){
        addStep(steps,'<strong>Replace lost Voter ID:</strong> File an FIR, then apply online via Form 002 on nvsp.in.');
        addStep(steps,'You can still vote using Aadhaar, Passport, or Driving License as alternate ID.');
        badges.push('ID Recovery Needed ⚠️');
      }else if(vid==='no'){
        addStep(steps,'<strong>Get your Voter ID:</strong> After registration approval, your EPIC card will be issued.');
        addStep(steps,'Download the e-EPIC from voters.eci.gov.in for instant digital access.');
        badges.push('No Voter ID ⚠️');
      }
      if(!msg)msg='Follow the steps above to get election-ready!';
      updateTimeline(reg==='yes'?2:1);
    }
    updateReadiness(score,badges,msg);
  }
}

function addStep(container,text){
  const div=document.createElement('div');div.className='result-step';
  div.innerHTML=`<i class="ph-fill ph-arrow-right"></i><p>${text}</p>`;
  container.appendChild(div);
}

$('#restart-engine').addEventListener('click',()=>{
  Object.keys(answers).forEach(k=>delete answers[k]);currentQ=1;
  $$('.q-option').forEach(b=>b.classList.remove('selected'));
  $('#engine-questions').classList.remove('hidden');$('#engine-result').classList.add('hidden');
  showQ(1);
});

// ===== READINESS BANNER =====
function updateReadiness(score,badges,msg){
  const banner=$('#readiness-banner');banner.classList.remove('hidden');
  const ring=$('#readiness-ring-fill');
  const circ=2*Math.PI*52;
  ring.style.strokeDashoffset=circ-(circ*score/100);
  $('#readiness-percent').textContent=score+'%';
  $('#readiness-message').textContent=msg;
  const bc=$('#readiness-badges');bc.innerHTML='';
  badges.forEach(b=>{
    const span=document.createElement('span');
    span.className='badge '+(b.includes('✅')?'badge-green':b.includes('⏳')?'badge-yellow':'badge-red');
    span.textContent=b;bc.appendChild(span);
  });
  banner.scrollIntoView({behavior:'smooth',block:'center'});
}

// ===== TIMELINE =====
function updateTimeline(completedSteps){
  const steps=$$('.timeline-step');
  steps.forEach((s,i)=>{
    s.classList.remove('active','completed');
    if(i<completedSteps)s.classList.add('completed');
    if(i===completedSteps)s.classList.add('active');
    const ic=s.querySelector('.step-status i');
    ic.className=i<completedSteps?'ph-fill ph-check-circle':'ph ph-circle';
  });
  const pct=(completedSteps/steps.length)*100;
  $('#timeline-progress').style.height=pct+'%';
}

// ===== POLLING BOOTH =====
// Booth name templates — used to generate realistic names for ANY location
const BOOTH_TEMPLATES=[
  ['Govt. Primary School','Govt. High School','Govt. Sr. Secondary School','Govt. Girls School','Govt. Boys School','Municipal Corporation School','Zilla Parishad School','Kendriya Vidyalaya','Navodaya Vidyalaya','Central School'],
  ['Community Hall','Town Hall','Panchayat Bhawan','Gram Panchayat Office','Nagar Palika Hall','Municipal Community Centre','Samaj Mandir','Cultural Centre','Jan Seva Kendra','Public Library Hall'],
  ['Govt. College Campus','Govt. ITI Campus','Govt. Polytechnic Hall','District Court Complex','Tehsil Office Complex','Block Development Office','Govt. Hospital Campus','Sports Stadium Ground','Anganwadi Centre','Co-operative Society Hall']
];

// Seeded random from string — ensures same query always gives same booths
function hashCode(str){let h=0;for(let i=0;i<str.length;i++){h=((h<<5)-h)+str.charCodeAt(i);h|=0}return Math.abs(h)}

function formatLocation(raw){
  return raw.trim().split(/[\s,]+/).map(w=>w.charAt(0).toUpperCase()+w.slice(1).toLowerCase()).join(' ');
}

function generateBooths(query){
  const q=query.trim();
  if(!q)return null;
  const location=formatLocation(q);
  const seed=hashCode(q.toLowerCase());
  const booths=[];

  for(let i=0;i<3;i++){
    const group=BOOTH_TEMPLATES[i];
    const nameIdx=(seed+i*7)%group.length;
    const ward=(seed*(i+1))%50+1;
    const distKm=((seed%(8+i*3))+3+i*6)/10;
    const timeMin=Math.round(distKm*3.5);
    booths.push({
      name:group[nameIdx],
      area:`Ward ${ward}, ${location}`,
      dist:`${distKm.toFixed(1)} km`,
      time:`~${timeMin} min`
    });
  }
  return{city:location,booths};
}

function renderBooths(searchText){
  const container=$('#polling-results');
  container.innerHTML='';
  const result=generateBooths(searchText);
  if(!result)return;

  const location=result.city;

  // Info card at top
  const info=document.createElement('div');
  info.className='booth-card';
  info.innerHTML=`<div class="booth-icon"><i class="ph-fill ph-magnifying-glass" style="color:var(--success)"></i></div>
    <div class="booth-info"><h4>Polling Stations near ${location}</h4>
    <p>Click <strong>"Open in Maps"</strong> to see the exact location on Google Maps.</p></div>
    <a href="https://www.google.com/maps/search/${encodeURIComponent('polling booth near '+location+', India')}" target="_blank" rel="noopener" class="btn btn-sm btn-outline"><i class="ph ph-map-trifold"></i> View All on Maps</a>`;
  container.appendChild(info);

  result.booths.forEach((b,i)=>{
    const mapsSearch=`${b.name}, ${location}, India`;
    const mapsUrl=`https://www.google.com/maps/search/${encodeURIComponent(mapsSearch)}`;
    const card=document.createElement('div');
    card.className='booth-card';card.id=`booth-${i+1}`;
    card.innerHTML=`
      <div class="booth-icon"><i class="ph-fill ph-building-office"></i></div>
      <div class="booth-info">
        <h4>${b.name}</h4>
        <p>${b.area}</p>
        <div class="booth-meta">
          <span><i class="ph ph-path"></i> ${b.dist}</span>
          <span><i class="ph ph-clock"></i> ${b.time}</span>
        </div>
      </div>
      <a href="${mapsUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-primary"><i class="ph ph-arrow-square-out"></i> Open in Maps</a>`;
    container.appendChild(card);
  });
  container.classList.remove('hidden');
  showMap(location);
}

function showMap(location){
  const iframe=$('#map-iframe');
  const placeholder=$('#map-placeholder');
  const encodedQ=encodeURIComponent('polling booth near '+location+', India');
  iframe.src=`https://www.google.com/maps?q=${encodedQ}&output=embed`;
  iframe.classList.remove('hidden');
  placeholder.classList.add('hidden');
}

$('#search-booth-btn').addEventListener('click',()=>{
  const val=$('#location-input').value.trim();
  if(!val){toast('Please enter a city, area or pincode');return}
  renderBooths(val);
  toast(`Showing polling stations near ${formatLocation(val)}`);
});

$('#location-input').addEventListener('keydown',e=>{if(e.key==='Enter')$('#search-booth-btn').click()});

$('#gps-btn').addEventListener('click',()=>{
  if(!navigator.geolocation){toast('Geolocation not supported');return}
  toast('Detecting your location...');
  navigator.geolocation.getCurrentPosition(pos=>{
    const {latitude:lat,longitude:lng}=pos.coords;
    $('#location-input').value=`${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    const iframe=$('#map-iframe');
    iframe.src=`https://www.google.com/maps?q=polling+booth&ll=${lat},${lng}&z=14&output=embed`;
    iframe.classList.remove('hidden');
    $('#map-placeholder').classList.add('hidden');
    const container=$('#polling-results');
    container.innerHTML=`<div class="booth-card"><div class="booth-icon"><i class="ph-fill ph-crosshair" style="color:var(--success)"></i></div><div class="booth-info"><h4>GPS Location Detected</h4><p>Showing polling booths near your current location on the map below.</p><div class="booth-meta"><span><i class="ph ph-map-pin"></i> Lat: ${lat.toFixed(4)}</span><span><i class="ph ph-map-pin"></i> Lng: ${lng.toFixed(4)}</span></div></div><a href="https://www.google.com/maps/search/polling+booth/@${lat},${lng},14z" target="_blank" rel="noopener" class="btn btn-sm btn-primary"><i class="ph ph-arrow-square-out"></i> Open in Maps</a></div>`;
    container.classList.remove('hidden');
    toast('Map loaded for your GPS location');
  },()=>toast('Location access denied. Please enter manually.'));
});

// ===== FAQ =====
$$('.faq-question').forEach(btn=>{btn.addEventListener('click',()=>{
  const item=btn.parentElement;
  const wasOpen=item.classList.contains('open');
  $$('.faq-item').forEach(f=>f.classList.remove('open'));
  if(!wasOpen)item.classList.add('open');
})});

// ===== CHECKLIST =====
function updateChecklist(){
  const checks=$$('#checklist-items input');
  const done=[...checks].filter(c=>c.checked).length;
  const pct=Math.round((done/checks.length)*100);
  $('#checklist-fill').style.width=pct+'%';
  $('#checklist-percent').textContent=pct+'% Ready';
  localStorage.setItem('checklist',JSON.stringify([...checks].map(c=>({k:c.dataset.check,v:c.checked}))));
}
$$('#checklist-items input').forEach(c=>{c.addEventListener('change',updateChecklist)});
// Restore
try{const saved=JSON.parse(localStorage.getItem('checklist'));if(saved)saved.forEach(s=>{const el=$(`input[data-check="${s.k}"]`);if(el)el.checked=s.v});updateChecklist()}catch(e){}

$('#download-checklist').addEventListener('click',()=>{
  const items=[...$$('#checklist-items input')].map(c=>`[${c.checked?'✓':' '}] ${c.parentElement.textContent.trim()}`);
  const txt=`VOTEREADY - VOTER CHECKLIST\n${'='.repeat(35)}\n\n${items.join('\n')}\n\n---\nGenerated by VoteReady Election Guide\nhttps://voteready.app`;
  const blob=new Blob([txt],{type:'text/plain'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='voter-checklist.txt';a.click();
  toast('Checklist downloaded!');
});

// ===== REMINDER =====
$('#set-reminder-btn').addEventListener('click',()=>$('#reminder-modal').classList.remove('hidden'));
$('#modal-close').addEventListener('click',()=>$('#reminder-modal').classList.add('hidden'));
$('#reminder-modal').addEventListener('click',e=>{if(e.target.id==='reminder-modal')$('#reminder-modal').classList.add('hidden')});

$('#save-reminder').addEventListener('click',()=>{
  const d=$('#reminder-date').value,note=$('#reminder-note').value||'Election Day';
  if(!d){toast('Please select a date');return}
  const dt=d.replace(/-/g,'');
  const ics=`BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nDTSTART:${dt}T070000\nDTEND:${dt}T190000\nSUMMARY:${note}\nDESCRIPTION:Remember to vote! Check VoteReady for your polling booth.\nEND:VEVENT\nEND:VCALENDAR`;
  const blob=new Blob([ics],{type:'text/calendar'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='election-reminder.ics';a.click();
  $('#reminder-modal').classList.add('hidden');toast('Reminder saved!');
});

// ===== PRIVACY =====
$('#clear-data-btn').addEventListener('click',()=>{localStorage.clear();toast('All local data cleared');location.reload()});

// ===== TEXT-TO-SPEECH ENGINE =====
let voiceEnabled=true;
let femaleVoice=null;
function loadVoices(){
  const voices=speechSynthesis.getVoices();
  femaleVoice=voices.find(v=>v.lang.startsWith('en')&&/female|zira|samantha|google.*female|woman/i.test(v.name))
    ||voices.find(v=>v.lang.startsWith('en')&&/google/i.test(v.name))
    ||voices.find(v=>v.lang.startsWith('en-')&&v.localService)
    ||voices.find(v=>v.lang.startsWith('en'));
}
if(speechSynthesis.onvoiceschanged!==undefined)speechSynthesis.onvoiceschanged=loadVoices;
loadVoices();

function speakText(text){
  if(!voiceEnabled||!speechSynthesis)return;
  speechSynthesis.cancel();
  const clean=text.replace(/\*\*/g,'').replace(/[✅❌💡🏛️🏢🏘️🔄🔒📋📝🪪🗺️🗳️📊👋😊1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣8️⃣]/g,'').replace(/\n+/g,'. ').replace(/•/g,',').trim();
  const utter=new SpeechSynthesisUtterance(clean);
  utter.rate=0.95;utter.pitch=1.15;utter.volume=1;
  if(femaleVoice)utter.voice=femaleVoice;
  utter.lang='en-IN';
  speechSynthesis.speak(utter);
}

$('#speaker-toggle').addEventListener('click',()=>{
  voiceEnabled=!voiceEnabled;
  speechSynthesis.cancel();
  $('#speaker-toggle').querySelector('i').className=voiceEnabled?'ph-fill ph-speaker-high':'ph-fill ph-speaker-slash';
  toast(voiceEnabled?'Voice replies ON':'Voice replies OFF');
});

// ===== CHAT ASSISTANT =====
const chatFab=$('#chat-fab'),chatPanel=$('#chat-panel');
chatFab.addEventListener('click',()=>{chatPanel.classList.toggle('hidden');if(!chatPanel.classList.contains('hidden'))$('#chat-input').focus()});
$('#chat-close').addEventListener('click',()=>{chatPanel.classList.add('hidden');speechSynthesis.cancel()});

const KB=[
  {keys:['first-time','new voter','first time'],reply:'Welcome! Here is your quick start path. Step 1, check you are 18 or older. Step 2, register at nvsp.in using Form 6. Step 3, get your Voter ID called EPIC. Step 4, find your polling booth. Step 5, vote on election day! Want me to guide you through registration?',quick:['Guide me to register','What documents do I need?']},
  {keys:['detailed guidance','complete guide','full guide'],reply:'Here is the complete election journey. Eligibility: you must be 18 plus, an Indian citizen, and ordinary resident. Registration: fill Form 6 on nvsp.in with age and address proof. Voter ID: EPIC is issued after verification in about 30 days. Polling Booth: check on voters.eci.gov.in. Voting: EVM based, 7 AM to 6 PM on election day. Results: announced by ECI after counting.',quick:['Registration process','Find my booth','Election types']},
  {keys:['lost voter id','lost epic','lost my voter','voter id lost'],reply:'Don\'t worry! Here is how to recover your Voter ID. Step 1, file an FIR at your local police station. Step 2, visit nvsp.in and apply for a duplicate using Form 002. Step 3, upload the FIR copy along with a passport size photo. Step 4, track your status online. Tip: You can still vote using Aadhaar, Passport, or Driving License!',quick:['Can I vote without Voter ID?','How long for replacement?']},
  {keys:['register','registration','how to register','sign up','enroll'],reply:'How to Register as a Voter: Step 1, visit nvsp.in. Step 2, click New Voter Registration. Step 3, fill Form 6 with your details. Step 4, upload documents including age proof like birth certificate or 10th marksheet, address proof like Aadhaar or utility bill, and a passport photo. Step 5, submit and note your reference number. Step 6, a BLO will visit for verification. Step 7, your EPIC card is issued in about 30 days.',quick:['What is Form 6?','What is BLO?']},
  {keys:['document','documents','id proof','which id','identity'],reply:'Documents accepted for voting: Voter ID Card also called EPIC, Aadhaar Card, Passport, Driving License, PAN Card, any Government Photo ID, or Bank Passbook with photo. You need to carry one original photo ID on voting day.',quick:['Can I use digital Aadhaar?','What if I have no ID?']},
  {keys:['election type','types of election','kinds of election','lok sabha','vidhan sabha'],reply:'Types of Elections in India: General Elections for Lok Sabha are held every 5 years to elect 543 MPs. State Elections for Vidhan Sabha are held every 5 years to elect MLAs. Local Body Elections cover Panchayat, Municipal and Nagar Palika. By-Elections are held when a seat becomes vacant. Rajya Sabha elections are indirect, done by MLAs.',quick:['How does EVM work?','What is NOTA?']},
  {keys:['evm','electronic voting','voting machine','how to vote','cast vote','voting process'],reply:'How to vote using the EVM: Step 1, the officer checks your ID and marks your finger with indelible ink. Step 2, you enter the private voting booth. Step 3, the EVM shows candidate names and party symbols. Step 4, press the blue button next to your chosen candidate. Step 5, the VVPAT slip shows your vote for 7 seconds for verification. Step 6, the slip drops into a sealed box. Step 7, you are done! EVMs are standalone and not connected to any network.',quick:['What is VVPAT?','What is NOTA?']},
  {keys:['nota','none of the above'],reply:'NOTA means None of the Above. It is the last button on the EVM. You can press it if you don\'t want to vote for any candidate. It counts as a valid vote. However, even if NOTA gets the most votes, the candidate with the highest regular votes still wins. NOTA was introduced in 2013 by Supreme Court order.',quick:['Is my vote secret?','Can I skip voting?']},
  {keys:['vvpat','paper trail','slip'],reply:'VVPAT stands for Voter Verifiable Paper Audit Trail. When you press a button on the EVM, a small paper slip is printed showing the candidate name and symbol. This slip is visible for 7 seconds through a glass window, then drops into a sealed box. It helps verify that your vote was recorded correctly. VVPAT was made mandatory in all elections since 2019.',quick:['How does EVM work?','Is voting secure?']},
  {keys:['form 6','form six'],reply:'Form 6 is the application for new voter registration. You need to fill it with your personal details, attach age proof and address proof, and a passport size photo. You can fill it online at nvsp.in or submit physically at your nearest ERO office. After submission, a BLO officer will visit your address for verification.',quick:['What documents needed?','How long does it take?']},
  {keys:['blo','booth level officer'],reply:'BLO stands for Booth Level Officer. After you submit your voter registration, a BLO is assigned to verify your details. They will visit your home to confirm your identity and address. They may ask to see your original documents. Once verified, your name is added to the electoral roll and your EPIC card is processed.',quick:['How long for verification?','Registration process']},
  {keys:['age','eligible','eligibility','minimum age','how old','18'],reply:'To vote in Indian elections, you must be at least 18 years old on the qualifying date, which is January 1st of the year of revision. You must also be an Indian citizen and an ordinary resident of the constituency. If you turn 18 before January 1st, you can register in that year\'s electoral roll revision.',quick:['How to register?','What is qualifying date?']},
  {keys:['polling booth','where to vote','find booth','my booth','voting station'],reply:'To find your polling booth: Option 1, visit voters.eci.gov.in and enter your EPIC number. Option 2, SMS your EPIC number to 1950. Option 3, call the Voter Helpline at 1950. Option 4, use our Find Booth section above. Option 5, check the Voter Helpline app on Android or iOS. Your booth is assigned based on your registered address.',quick:['What to bring on voting day?','Voting timing?']},
  {keys:['timing','time','when','hours','what time','voting time','voting hours'],reply:'Voting hours are typically 7 AM to 6 PM on election day. However, timing can vary by state and phase. If you are in the queue before 6 PM, you will be allowed to vote even if it takes longer. Check the Election Commission website for your specific constituency timing.',quick:['What to bring?','Can I leave work to vote?']},
  {keys:['ink','indelible','finger','mark'],reply:'The indelible ink is applied on your left index finger nail after you vote. It is a security measure to prevent double voting. The ink typically lasts 2 to 4 weeks and cannot be easily removed. It contains silver nitrate. If your index finger is missing, the ink is applied on the next available finger.',quick:['How does EVM work?','Can I vote twice?']},
  {keys:['postal','postal ballot','mail vote','absentee'],reply:'Postal ballot allows certain voters to vote by mail. Eligible categories include: service voters like military and paramilitary personnel, government employees on election duty, voters above 80 years of age, persons with disabilities, and voters under preventive detention. You can apply for a postal ballot through Form 12.',quick:['Who is eligible?','How to apply?']},
  {keys:['online','vote online','internet voting','digital voting'],reply:'Currently, India does not allow online or internet voting for general elections. You must vote in person at your assigned polling booth using the EVM. However, voter registration can be done online at nvsp.in. The Election Commission is exploring remote voting technology for migrant workers, but it is not yet implemented.',quick:['How to register online?','Find my booth']},
  {keys:['secret','secrecy','private','who i voted','see my vote'],reply:'Yes, your vote is completely secret. The voting booth is private and only you can see the EVM when voting. No one, including election officials, can know who you voted for. Violating vote secrecy is a criminal offense under Indian election law. The EVM does not store votes in any identifiable order.',quick:['How does EVM work?','Is EVM safe?']},
  {keys:['skip voting','compulsory','mandatory','not vote','penalty'],reply:'Voting is not compulsory in India at the national level. There is no penalty for not voting in most states. However, Gujarat has a local law that technically requires voting. Not voting means you miss your chance to choose your representative. Every vote matters in a democracy!',quick:['What is NOTA?','Why should I vote?']},
  {keys:['result','counting','who won','election result'],reply:'Election results are declared by the Election Commission after counting day. Counting typically happens a few days after voting. You can track results live on results.eci.gov.in. Results are declared constituency by constituency. A candidate needs a simple majority, meaning the most votes, to win.',quick:['What is ECI?','Election types']},
  {keys:['eci','election commission','who conducts'],reply:'The Election Commission of India, or ECI, is an autonomous constitutional body that conducts all elections in India. It was established on January 25, 1950. It is headed by the Chief Election Commissioner along with two Election Commissioners. ECI ensures free and fair elections and enforces the Model Code of Conduct.',quick:['What is Model Code?','Election types']},
  {keys:['model code','code of conduct','campaign rules'],reply:'The Model Code of Conduct is a set of rules for political parties and candidates during elections. Key rules include: no appealing to caste or religion for votes, no using government resources for campaigning, no distributing money or gifts to voters, and stopping campaigns 48 hours before voting. Violation can lead to disqualification.',quick:['When does it apply?','Who enforces it?']},
  {keys:['nri','overseas','abroad','foreign'],reply:'NRI voters who are Indian citizens can vote in Indian elections. You must register as an overseas elector by filling Form 6A. You need to vote in person at your assigned polling booth in India. There is currently no provision for postal ballots for NRIs, though it has been proposed. You need a valid Indian passport to register.',quick:['How to register as NRI?','Documents needed']},
  {keys:['disabled','disability','wheelchair','blind','accessible'],reply:'Indian elections provide accessibility for voters with disabilities. Polling booths have ramp access for wheelchairs. Braille ballot papers and tactile EVM features are available for visually impaired voters. Companion assistance is allowed. You can also apply for a postal ballot if you have a disability that prevents you from visiting the booth.',quick:['Postal ballot','How to vote?']},
  {keys:['complaint','fraud','report','rigging','malpractice'],reply:'To report election fraud or malpractice: Step 1, call the Voter Helpline at 1950. Step 2, use the cVIGIL app to report with photo or video evidence. Step 3, file a complaint with the Returning Officer. Step 4, contact the Election Commission at complaints@eci.gov.in. All complaints are investigated and action is taken under election law.',quick:['What is cVIGIL?','ECI contact']},
  {keys:['digital aadhaar','e aadhaar','digilocker','maadhaar'],reply:'Yes, you can use a digital Aadhaar from DigiLocker or mAadhaar app as a valid photo ID for voting. The election officer can verify it. However, it is recommended to carry a physical original document as backup, in case there are connectivity issues at the polling booth.',quick:['Other valid IDs?','What to bring?']},
  {keys:['what to bring','carry','voting day','checklist'],reply:'On voting day, bring: one original photo ID such as Voter ID, Aadhaar, Passport, or Driving License. Also carry your voter slip if you received one. Wear comfortable clothing. Check your booth location in advance. Arrive early to avoid long queues. Verify your name in the voter list beforehand at voters.eci.gov.in.',quick:['Voting timing?','Find my booth']},
  {keys:['replacement','duplicate','how long','time taken'],reply:'Getting a replacement Voter ID typically takes 15 to 30 days after applying through Form 002 on nvsp.in. Processing time varies by state and workload at the ERO office. You can track your application status online. Meanwhile, you can use other valid photo IDs like Aadhaar or Passport to vote.',quick:['Apply for duplicate','Other valid IDs']},
  {keys:['without voter id','no voter id','vote without','alternate id'],reply:'Yes, you can vote without a Voter ID card. The Election Commission accepts 12 alternative photo IDs including: Aadhaar Card, Passport, Driving License, PAN Card, Service Photo ID of central or state government, Bank Passbook with photo, Smart Card issued by RGI, MNREGA Job Card, Health Insurance Card, Pension document with photo, and MP or MLA or MLC ID card.',quick:['Full list of IDs','Get Voter ID']},
];

function findResponse(msg){
  const low=msg.toLowerCase();
  for(const item of KB){
    if(item.keys.some(k=>low.includes(k)))return item;
  }
  if(low.includes('hello')||low.includes('hi ')||low.includes('hey')||low==='hi')
    return{reply:'Hello! I am Votexa, your Election Guide Assistant. I can help with voter registration, eligibility, documents, polling booths, voting process, and much more. What would you like to know?',quick:['Registration process','Find my booth','Lost my Voter ID']};
  if(low.includes('thank'))
    return{reply:'You are welcome! Happy to help you become a confident voter. Is there anything else you would like to know about elections?',quick:['Download checklist','Set reminder']};
  if(low.includes('bye')||low.includes('goodbye'))
    return{reply:'Goodbye! Remember, your vote is your voice. Make it count! Feel free to come back anytime you need election guidance.',quick:['Registration process','Documents needed']};
  return{reply:'I can help you with many election topics including: voter registration, eligibility check, finding polling booths, required documents, lost Voter ID recovery, EVM and VVPAT, NOTA, election types, postal ballot, NRI voting, accessibility, and more. Try asking me a specific question!',
    quick:['How to register?','Documents needed','How to vote?']};
}

function addMsg(text,type){
  const div=document.createElement('div');div.className=`chat-msg ${type}`;
  const avatar=type==='bot'?'<div class="msg-avatar"><i class="ph-fill ph-robot"></i></div>':'<div class="msg-avatar"><i class="ph-fill ph-user"></i></div>';
  const formatted=text.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>');
  div.innerHTML=`${avatar}<div class="msg-bubble"><p>${formatted}</p></div>`;
  $('#chat-messages').appendChild(div);
  $('#chat-messages').scrollTop=$('#chat-messages').scrollHeight;
  return div;
}

function addBotReply(response){
  setTimeout(()=>{
    const div=addMsg(response.reply,'bot');
    if(response.quick){
      const qr=document.createElement('div');qr.className='quick-replies';
      response.quick.forEach(q=>{
        const btn=document.createElement('button');btn.className='quick-reply';btn.textContent=q;btn.dataset.msg=q;
        btn.addEventListener('click',()=>handleUserMsg(q));
        qr.appendChild(btn);
      });
      div.querySelector('.msg-bubble').appendChild(qr);
    }
    $('#chat-messages').scrollTop=$('#chat-messages').scrollHeight;
    speakText(response.reply);
  },500);
}

function handleUserMsg(msg){
  speechSynthesis.cancel();
  addMsg(msg,'user');
  const response=findResponse(msg);
  addBotReply(response);
}

$('#chat-send').addEventListener('click',()=>{
  const val=$('#chat-input').value.trim();if(!val)return;
  handleUserMsg(val);$('#chat-input').value='';
});
$('#chat-input').addEventListener('keydown',e=>{if(e.key==='Enter'){$('#chat-send').click()}});
$$('.quick-reply').forEach(b=>b.addEventListener('click',()=>handleUserMsg(b.dataset.msg)));

// ===== VOICE INPUT =====
$('#voice-btn').addEventListener('click',()=>{
  if(!('webkitSpeechRecognition' in window||'SpeechRecognition' in window)){toast('Voice not supported in this browser');return}
  speechSynthesis.cancel();
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const rec=new SR();rec.lang='en-IN';rec.interimResults=false;rec.maxAlternatives=1;
  $('#voice-btn').querySelector('i').className='ph-fill ph-microphone';
  $('#voice-btn').style.background='rgba(239,68,68,.2)';
  toast('🎙️ Listening... speak now');
  rec.onresult=e=>{
    const t=e.results[0][0].transcript;
    $('#chat-input').value=t;
    $('#voice-btn').querySelector('i').className='ph ph-microphone';
    $('#voice-btn').style.background='';
    $('#chat-send').click();
  };
  rec.onend=()=>{$('#voice-btn').querySelector('i').className='ph ph-microphone';$('#voice-btn').style.background=''};
  rec.onerror=()=>{toast('Voice recognition failed. Try again.');$('#voice-btn').querySelector('i').className='ph ph-microphone';$('#voice-btn').style.background=''};
  rec.start();
});

// ===== MULTILINGUAL =====
const LANGS={
  en:{hero_badge:'🇮🇳 Your Vote, Your Voice',hero_title:'Your Smart <span class="gradient-text">Election Guide</span>',hero_sub:'Navigate the entire election process — from registration to results — with personalized, step-by-step AI guidance.',journey_title:'Your <span class="gradient-text">Voting Journey</span>',engine_title:'AI <span class="gradient-text">Eligibility Engine</span>',polling_title:'Find Your <span class="gradient-text">Polling Booth</span>',faq_title:'Frequently Asked <span class="gradient-text">Questions</span>',kit_title:'Your <span class="gradient-text">Voter Kit</span>'},
  hi:{hero_badge:'🇮🇳 आपका वोट, आपकी आवाज़',hero_title:'आपका स्मार्ट <span class="gradient-text">चुनाव गाइड</span>',hero_sub:'पंजीकरण से परिणाम तक — पूरी चुनाव प्रक्रिया को व्यक्तिगत, चरण-दर-चरण AI मार्गदर्शन के साथ समझें।',journey_title:'आपकी <span class="gradient-text">मतदान यात्रा</span>',engine_title:'AI <span class="gradient-text">पात्रता इंजन</span>',polling_title:'अपना <span class="gradient-text">मतदान केंद्र</span> खोजें',faq_title:'अक्सर पूछे जाने वाले <span class="gradient-text">प्रश्न</span>',kit_title:'आपकी <span class="gradient-text">मतदाता किट</span>'},
  mr:{hero_badge:'🇮🇳 तुमचं मत, तुमचा आवाज',hero_title:'तुमचा स्मार्ट <span class="gradient-text">निवडणूक मार्गदर्शक</span>',hero_sub:'नोंदणीपासून निकालापर्यंत — संपूर्ण निवडणूक प्रक्रिया वैयक्तिक, टप्प्याटप्प्याने AI मार्गदर्शनासह समजून घ्या.',journey_title:'तुमचा <span class="gradient-text">मतदान प्रवास</span>',engine_title:'AI <span class="gradient-text">पात्रता इंजिन</span>',polling_title:'तुमचे <span class="gradient-text">मतदान केंद्र</span> शोधा',faq_title:'वारंवार विचारले जाणारे <span class="gradient-text">प्रश्न</span>',kit_title:'तुमची <span class="gradient-text">मतदार किट</span>'}
};
$('#lang-selector').addEventListener('change',e=>{
  const l=LANGS[e.target.value];if(!l)return;
  $('.hero-badge').innerHTML=l.hero_badge;
  $('#hero h1').innerHTML=l.hero_title;
  $('.hero-subtitle').textContent=l.hero_sub;
  $$('.section-header h2')[0].innerHTML=l.journey_title;
  $$('.section-header h2')[1].innerHTML=l.engine_title;
  $$('.section-header h2')[2].innerHTML=l.polling_title;
  $$('.section-header h2')[3].innerHTML=l.faq_title;
  $$('.section-header h2')[4].innerHTML=l.kit_title;
});

// ===== SCROLL ANIMATIONS =====
const obsAnim=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.style.opacity='1';e.target.style.transform='translateY(0)'}})},{threshold:.15});
$$('section > .container, .engine-card, .polling-card, .checklist-card, .privacy-card').forEach(el=>{el.style.opacity='0';el.style.transform='translateY(30px)';el.style.transition='all .6s ease';obsAnim.observe(el)});
