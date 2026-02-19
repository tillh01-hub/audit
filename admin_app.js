let checklist = [
    { id:1, name:"Cleanliness", level:"L3" },
    { id:2, name:"Food Storage", level:"L3" },
    { id:3, name:"Uniform Compliance", level:"L1" }
  ];
  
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
  