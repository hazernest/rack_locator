const RACK_ROWS = 5;
const RACK_COLS = 6;
const RACK_COUNT = 3;

let mode = 'locate';
let lot = '';
let messageEl = document.getElementById('message');
let lotInput = document.getElementById('lot-input');
let selectedCell = null;
let currentRack = 0;

// racks[rackIndex][row][col]
let racks = Array.from({length: RACK_COUNT}, ()=>
  Array.from({length: RACK_ROWS}, ()=> Array.from({length: RACK_COLS}, ()=> null))
);

function findLot(lotNum){
  for(let rk=0; rk<RACK_COUNT; rk++){
    for(let r=0; r<RACK_ROWS; r++){
      for(let c=0; c<RACK_COLS; c++){
        if(racks[rk][r][c] === lotNum) return {rk,r,c};
      }
    }
  }
  return null;
}

function setMessage(txt){
  messageEl.textContent = txt || '';
}

function renderGrid(){
  const grid = document.getElementById('grid');
  grid.innerHTML = '';
  grid.style.gridTemplateColumns = `repeat(${RACK_COLS}, 1fr)`;
  const rack = racks[currentRack];
  for(let r=0;r<RACK_ROWS;r++){
    for(let c=0;c<RACK_COLS;c++){
      const cell = document.createElement('div');
      cell.className = 'cell';
      const val = rack[r][c];
      if(val) cell.classList.add('occupied');
      if(selectedCell && selectedCell.r===r && selectedCell.c===c) cell.classList.add('selected');
      if(val === lot && mode !== 'deposit') cell.classList.add('target');
      cell.textContent = val || 'Empty';
      cell.addEventListener('click', ()=>{
        if(mode === 'deposit'){
          if(racks[currentRack][r][c]){ setMessage('Slot already occupied'); return; }
          selectedCell = {r,c};
          setMessage(`Selected Rack ${currentRack+1}, Row ${r+1}, Column ${c+1}`);
          renderGrid();
        }
      });
      grid.appendChild(cell);
    }
  }
}

function setMode(newMode){
  mode = newMode;
  document.querySelectorAll('.mode-btn').forEach(btn=>btn.classList.remove('active'));
  document.getElementById('mode-'+newMode).classList.add('active');
  document.getElementById('search-btn').style.display = newMode === 'locate' ? 'inline-block' : 'none';
  document.getElementById('confirm-deposit').style.display = newMode === 'deposit' ? 'inline-block' : 'none';
  document.getElementById('confirm-withdraw').style.display = newMode === 'withdraw' ? 'inline-block' : 'none';
  selectedCell = null;
  setMessage('');
  renderGrid();
}

function handleSearch(){
  lot = lotInput.value.trim();
  if(!lot){ setMessage('Enter lot to search'); return; }
  const loc = findLot(lot);
  if(!loc){ selectedCell = null; setMessage('Lot not found'); }
  else{ currentRack = loc.rk; selectedCell = {r:loc.r,c:loc.c}; setMessage(`Found at Rack ${loc.rk+1}, Row ${loc.r+1}, Column ${loc.c+1}`); }
  renderAll();
}

function handleDeposit(){
  lot = lotInput.value.trim();
  if(!lot || !selectedCell){ setMessage('Enter lot and select empty slot'); return; }
  if(findLot(lot)){ setMessage('Lot already exists in racks'); return; }
  racks[currentRack][selectedCell.r][selectedCell.c] = lot;
  setMessage('Deposit successful');
  lotInput.value = '';
  lot = '';
  selectedCell = null;
  renderAll();
}

function handleWithdraw(){
  lot = lotInput.value.trim();
  if(!lot){ setMessage('Enter lot to withdraw'); return; }
  const loc = findLot(lot);
  if(!loc){ setMessage('Lot not found'); return; }
  racks[loc.rk][loc.r][loc.c] = null;
  currentRack = loc.rk;
  selectedCell = null;
  setMessage(`Withdrawn from Rack ${loc.rk+1}, Row ${loc.r+1}, Column ${loc.c+1}`);
  lotInput.value = '';
  lot = '';
  renderAll();
}

function renderRackNav(){
  const nav = document.getElementById('rack-nav');
  nav.innerHTML = '';
  for(let i=0;i<RACK_COUNT;i++){
    const btn = document.createElement('button');
    btn.textContent = 'Rack '+(i+1);
    if(i===currentRack) btn.classList.add('active');
    btn.addEventListener('click', ()=>{ currentRack = i; selectedCell=null; renderAll(); });
    nav.appendChild(btn);
  }
}

function renderAll(){ renderGrid(); renderRackNav(); }

// Wire up UI
document.getElementById('mode-locate').addEventListener('click', ()=>setMode('locate'));
document.getElementById('mode-deposit').addEventListener('click', ()=>setMode('deposit'));
document.getElementById('mode-withdraw').addEventListener('click', ()=>setMode('withdraw'));
document.getElementById('search-btn').addEventListener('click', handleSearch);
document.getElementById('confirm-deposit').addEventListener('click', handleDeposit);
document.getElementById('confirm-withdraw').addEventListener('click', handleWithdraw);
lotInput.addEventListener('input', (e)=>{ lot = e.target.value; renderGrid(); });

// initial render
setMode('locate');
renderAll();
