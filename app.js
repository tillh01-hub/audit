const { jsPDF } = window.jspdf;

/* ================================
   MASTER CHECKLIST (YOUR ITEMS)
================================ */

let defaultChecklist = [
  { id:1, name:"Breading table clean", level:"L3" },
  { id:2, name:"Shaker basket clean", level:"L3" },
  { id:3, name:"Dip water reasonable", level:"L3" },
  { id:4, name:"Cool room clean", level:"L3" },
  { id:5, name:"Soak tank clean", level:"L3" },
  { id:6, name:"Flour sifted", level:"L1" },
  { id:7, name:"Dribs trays out", level:"L1" },
  { id:8, name:"Tools and racks separated", level:"L1" },
  { id:9, name:"Bins empty", level:"L1" },
  { id:10, name:"Cookers clean", level:"L3" },
  { id:11, name:"Transfer tray out", level:"L1" },
  { id:12, name:"Oven clean", level:"L3" },
  { id:13, name:"Oven trays clean", level:"L3" },
  { id:14, name:"Oven hot", level:"L1" },
  { id:15, name:"Dip basket clean", level:"L3" },
  { id:16, name:"Floor clean", level:"L3" },
  { id:17, name:"Crates washed and outside", level:"L1" },
  { id:18, name:"Cardboard removed", level:"L1" },
  { id:19, name:"Orders put away", level:"L1" }
];

// FORCE LOAD YOUR LIST
let checklist = defaultChecklist;
localStorage.setItem('adminChecklist', JSON.stringify(defaultChecklist));

const failureReasons = [
  "Not Clean",
  "Out of Date",
  "Damaged",
  "Missing",
  "Incorrect Procedure",
  "Other"
];

let results = [];
let currentIndex = 0;
let currentStream = null;
let usingRearCamera = true;

/* ================================
   START AUDIT
================================ */

function startAudit(){
  const auditor = document.getElementById("auditorName").value.trim();
  const store = document.getElementById("storeName").value.trim();

  if(!auditor || !store){
    alert("Enter Auditor and Store Name");
    return;
  }

  document.getElementById("startSection").classList.add("hidden");
  document.getElementById("auditSection").classList.remove("hidden");
  document.getElementById("nextBtn").classList.remove("hidden");

  renderItem(currentIndex);
  updateProgress();
}

/* ================================
   RENDER ITEM
================================ */

function renderItem(index){
  const item = checklist[index];

  document.getElementById("auditSection").innerHTML = `
    <div class="section">
      <strong>${item.name} (${item.level})</strong>

      <select id="resultSelect" onchange="handleResult(${item.id}, this.value)">
        <option value="">Select Result</option>
        <option value="Pass">Pass</option>
        <option value="Fail">Fail</option>
      </select>

      <div id="failOptions" class="hidden">
        <select id="failReasonSelect" onchange="setFailureReason(${item.id}, this.value)">
          <option value="">Select Reason</option>
          ${failureReasons.map(r=>`<option value="${r}">${r}</option>`).join("")}
        </select>
      </div>

      <div id="camera"></div>
      <img id="photo" class="hidden">
      <div id="statusBar" class="status-bar hidden"></div>
    </div>
  `;
}

/* ================================
   HANDLE RESULT
================================ */

function handleResult(id,value){

  const item = checklist.find(i=>i.id===id);

  let existing = results.find(r=>r.id===id);

  if(!existing){
    results.push({id, name:item.name, level:item.level, status:value, reason:"", photo:null});
  } else {
    existing.status = value;
  }

  document.getElementById("failOptions").classList.toggle("hidden", value!=="Fail");

  const bar = document.getElementById("statusBar");

  if(value==="Pass"){
    bar.textContent="PASSED";
    bar.style.background="#0f9d58";
    bar.classList.remove("hidden");
  }
  else if(value==="Fail"){
    bar.textContent="FAILED";
    bar.style.background="#d93025";
    bar.classList.remove("hidden");
  }

  openCamera();
}

function setFailureReason(id,reason){
  let r = results.find(res=>res.id===id);
  if(r) r.reason = reason;
}

/* ================================
   CAMERA WITH SWITCH BUTTON
================================ */

async function openCamera(){

  const mode = usingRearCamera ? "environment" : "user";

  document.getElementById("camera").innerHTML = `
    <video id="video" autoplay playsinline></video>
    <button onclick="capturePhoto()">Capture</button>
    <button onclick="switchCamera()">Switch Camera</button>
    <canvas id="canvas" style="display:none;"></canvas>
  `;

  if(currentStream){
    currentStream.getTracks().forEach(track=>track.stop());
  }

  try{
    currentStream = await navigator.mediaDevices.getUserMedia({
      video:{ facingMode: mode }
    });
  }catch{
    currentStream = await navigator.mediaDevices.getUserMedia({ video:true });
  }

  document.getElementById("video").srcObject = currentStream;
}

function switchCamera(){
  usingRearCamera = !usingRearCamera;
  openCamera();
}

function capturePhoto(){

  const video = document.getElementById("video");
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  ctx.drawImage(video,0,0);

  const dataURL = canvas.toDataURL("image/jpeg",0.7);

  let r = results.find(res=>res.id===checklist[currentIndex].id);
  r.photo = dataURL;

  currentStream.getTracks().forEach(track=>track.stop());

  document.getElementById("photo").src = dataURL;
  document.getElementById("photo").classList.remove("hidden");
  document.getElementById("camera").innerHTML="<p>Photo Captured ✅</p>";
}

/* ================================
   NEXT ITEM
================================ */

function nextItem(){

  const r = results.find(res=>res.id===checklist[currentIndex].id);
  const sel = document.getElementById("resultSelect").value;

  if(!sel || !r.photo || (sel==="Fail" && !r.reason)){
    alert("Complete selection + photo");
    return;
  }

  currentIndex++;
  updateProgress();

  if(currentIndex>=checklist.length){
    showReview();
  } else {
    renderItem(currentIndex);
  }
}

/* ================================
   REVIEW + SCORE %
================================ */

function showReview(){

  document.getElementById("auditSection").classList.add("hidden");
  document.getElementById("nextBtn").classList.add("hidden");

  let passCount = results.filter(r=>r.status==="Pass").length;
  let score = Math.round((passCount / checklist.length) * 100);

  let html = `<h2>Review Audit</h2>
              <h3>Score: ${score}%</h3>`;

  results.forEach((r,i)=>{
    html += `
      <div class="section">
        <strong>${r.name} - ${r.status}</strong>
        <img src="${r.photo}">
        <button onclick="editItem(${i})">Edit</button>
      </div>
    `;
  });

  html += `<button onclick="generatePDF()">Confirm & Generate Report</button>`;

  document.getElementById("reviewSection").innerHTML = html;
  document.getElementById("reviewSection").classList.remove("hidden");
}

function editItem(index){
  currentIndex = index;
  document.getElementById("reviewSection").classList.add("hidden");
  document.getElementById("auditSection").classList.remove("hidden");
  document.getElementById("nextBtn").classList.remove("hidden");
  renderItem(currentIndex);
}

/* ================================
   PROGRESS BAR
================================ */

function updateProgress(){
  let progress = Math.floor((currentIndex/checklist.length)*100);
  document.getElementById("progressBar").style.width = progress+"%";
}

/* ================================
   PDF
================================ */

function generatePDF(){

  const doc = new jsPDF();
  let y=20;

  doc.text("AUDIT REPORT",20,y);
  y+=10;

  results.forEach(r=>{
    doc.text(`${r.name}: ${r.status}`,20,y);
    y+=8;
    if(r.photo){
      doc.addImage(r.photo,'JPEG',20,y,160,90);
      y+=95;
    }
  });

  doc.save("Audit_Report.pdf");
}
