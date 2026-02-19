let checklist = [
    { id:1, name:"Breading table clean", level:"L3" },
    { id:2, name:"Shaker basket clean", level:"L1" },
    { id:3, name:"Dip water reasonable", level:"L3" },
    { id:4, name:"Cool room clean", level:"L1" },
    { id:5, name:"Soak tank clean", level:"L1" },
    { id:6, name:"Flour sifted", level:"L1" },
    { id:7, name:"Dribs trays out", level:"L3" },
    { id:8, name:"Tools and racks separated", level:"L1" },
    { id:9, name:"Bins empty", level:"L1" },
    { id:10, name:"Cookers clean", level:"L3" },
    { id:11, name:"Transfer tray out", level:"L1" },
    { id:12, name:"Oven clean", level:"L3" },
    { id:13, name:"Oven trays clean", level:"L3" },
    { id:14, name:"Oven hot", level:"L1" },
    { id:15, name:"Dip basket clean", level:"L3" },
    { id:16, name:"Floor clean", level:"L1" },
    { id:17, name:"Crates washed and outside", level:"L1" },
    { id:18, name:"Cardboard removed", level:"L1" },
    { id:19, name:"Orders put away", level:"L1" }
  ];
  
  let nextId = checklist.length + 1;
  
  let nextId = checklist.length + 1;
  
  const checklistContainer = document.getElementById("checklistContainer");
  
  function renderChecklist() {
    checklistContainer.innerHTML = '';
    checklist.forEach(item => {
      const div = document.createElement('div');
      div.className = 'itemCard';
      div.innerHTML = `
        <input type="text" value="${item.name}" onchange="updateItemName(${item.id}, this.value)">
        <select onchange="updateItemLevel(${item.id}, this.value)">
          <option value="L1" ${item.level==='L1'?'selected':''}>L1</option>
          <option value="L3" ${item.level==='L3'?'selected':''}>L3</option>
        </select>
        <button onclick="deleteItem(${item.id})">Delete</button>
      `;
      checklistContainer.appendChild(div);
    });
  }
  
  function addItem(){
    checklist.push({id: nextId++, name:"New Item", level:"L1"});
    renderChecklist();
  }
  
  function updateItemName(id, value){
    const item = checklist.find(i=>i.id===id);
    if(item) item.name = value;
  }
  
  function updateItemLevel(id, value){
    const item = checklist.find(i=>i.id===id);
    if(item) item.level = value;
  }
  
  function deleteItem(id){
    checklist = checklist.filter(i=>i.id!==id);
    renderChecklist();
  }
  
  function saveSettings(){
    const auditor = document.getElementById("defaultAuditor").value.trim();
    const store = document.getElementById("defaultStore").value.trim();
    localStorage.setItem('adminChecklist', JSON.stringify(checklist));
    alert(`Settings Saved!\nAuditor: ${auditor}\nStore: ${store}\nChecklist Items: ${checklist.length}`);
  }
  
  // Initial render
  renderChecklist();

  
