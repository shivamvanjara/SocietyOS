const q = selector => document.querySelector(selector);
const roles = [...document.querySelectorAll('.roles button')];
const screens = [
  ['visits','bills','issues','rooms'],
  ['visits','bills','issues','rooms'],
  ['waiting','inside','departed','incidents']
];
const flat = 'A-204';
const status = {
  visits:['Expected','Inside','Checked out'], bills:['Due','Paid'],
  issues:['Open','In progress','Resolved'], rooms:['Requested','Confirmed','Cancelled'],
  incidents:['Reported','Reviewed']
};
const labels = {
  visits:'Visitors', bills:'Maintenance', issues:'Complaints', rooms:'Facilities',
  waiting:'Expected', inside:'On site', departed:'Departures', incidents:'Incidents'
};
const help = {
  visits:'Oversee visits across all flats. Switch to Security Guard to check visitors in or out.',
  bills:'Record a maintenance payment and see the balance update. No money changes hands.',
  issues:'Assign a maintenance team and resolve complaints. Residents can track the status.',
  rooms:'Review booking requests and manage confirmed slots.',
  waiting:'Check the visitor name and pass number, then check them in.',
  inside:'Check visitors out when they leave the property.',
  departed:'Review visitors who have left during this shift.',
  incidents:'Log a sample gate incident for the next shift.'
};
const residentHelp = {
  visits:'Create a sample visitor pass, then switch to Security Guard to use it at the gate.',
  bills:'View your flat’s balance and simulate a payment. No money changes hands.',
  issues:'Report a sample issue and switch to Admin to resolve it.',
  rooms:'Request a facility, then switch to Admin to confirm it.'
};
let role, active, data;
function reset(){
  role=0;
  active='visits';
  data={
    visits:[['Courier delivery',flat,'Main gate · Pass 101',0],['Plumber','B-101','Service gate · Pass 102',0],['Guest','C-302','Main gate · Pass 103',1]],
    bills:[flat,'B-101','C-302'].map((unit,i)=>[unit,unit,'Monthly maintenance · ₹2,400',i===2?1:0]),
    issues:[['Leaking tap','B-101','Garden',0],['Lift light flickering',flat,'Lift 2',1],['Loose railing','C-302','Terrace',2]],
    rooms:[['Clubhouse',flat,'Saturday · 4–6 pm',0],['Badminton court','B-101','Sunday · 8–9 am',0],['Community hall','C-302','Sunday · 6–8 pm',1]],
    incidents:[['Visitor parking blocked','Main gate','Morning shift',0]]
  };
  draw();
}
const gate=['waiting','inside','departed'];
function rows(key){
  if(gate.includes(key)) return data.visits.filter(r=>r[3]===gate.indexOf(key));
  return data[key].filter(r=>role!==1 || r[1]===flat);
}
function metric(key){
  const list=rows(key);
  if(gate.includes(key)) return list.length+' visitors';
  const n=list.filter(r=>r[3]<(key==='issues'?2:1)).length;
  if(key==='bills')return '₹'+(n*2400).toLocaleString('en-IN')+' due';
  return n+' '+({visits:'expected',rooms:'pending',issues:'active',incidents:'open'})[key];
}
function button(label,action){
  const b=document.createElement('button');b.textContent=label;b.onclick=action;return b;
}
function update(message){
  draw(message);
  q('nav [aria-pressed=true]').focus({preventScroll:true});
}
function addSample(){
  const n=data[active].length+1;
  const options={
    visits:['Create visitor pass','Guest '+n,'Main gate · Pass '+(100+n),'Switch to Security Guard → Expected to check in this guest.'],
    issues:['Report issue','Water supply issue #'+n,'Kitchen','Switch to Admin → Complaints to assign a team.'],
    rooms:['Request booking','Meeting room','Saturday · '+n+':00 pm','Switch to Admin → Facilities to confirm this request.'],
    incidents:['Report incident','Gate sensor alert #'+n,'Evening shift','Logged for the next shift.']
  };
  const [label,name,detail,note]=options[active];
  const b=button(label,()=>{
    data[active].unshift([name,role===2?'Main gate':flat,detail,0]);
    update(name+' · '+detail+'. '+note);
  });
  b.className='act';q('#list').append(b);
  if(n>=10){b.disabled=true;b.textContent='Sample limit reached · Reset to restart'}
}
function draw(note=''){
  roles.forEach((b,i)=>b.setAttribute('aria-pressed',role===i));
  q('.eyebrow').textContent=['Society administrator','Resident · '+flat,'Security guard · Main gate'][role];
  q('nav').replaceChildren();
  for(const key of screens[role]){
    const b=button(labels[key],()=>{active=key;update('')});
    const count=document.createElement('strong');count.textContent=metric(key);b.append(count);
    b.setAttribute('aria-pressed',active===key);q('nav').append(b);
  }
  q('h2').textContent=(role===1?'My ':'')+labels[active];
  q('#hint').textContent=(role===1?residentHelp:help)[active];
  q('#notice').textContent=note;
  const list=q('#list');list.replaceChildren();
  if((role===1&&active!=='bills')||active==='incidents')addSample();
  const records=rows(active);
  if(!records.length){const empty=document.createElement('p');empty.textContent='No records yet.';list.append(empty);}
  for(const record of records){
    const [name,unit,detail,stage]=record;
    const states=status[active]||status.visits;
    const item=document.createElement('div');item.className='item';
    const info=document.createElement('div'),title=document.createElement('b'),sub=document.createElement('small');
    title.textContent=name;sub.textContent=(name===unit?'':unit+' · ')+detail;info.append(title,sub);
    const tag=document.createElement('span');tag.className='status'+(stage?' done':'');tag.textContent=states[stage];item.append(info,tag);
    const actions=[
      {bills:['Mark paid'],issues:['Assign team','Resolve'],rooms:['Confirm','Cancel booking']},
      {bills:['Simulate payment']},
      {waiting:['Check in'],inside:[null,'Check out'],incidents:['Mark reviewed']}
    ][role];
    const label=actions[active]?.[stage];
    if(label){
      const b=button(label,()=>{
        record[3]++;
        if(active==='waiting')active='inside';
        else if(active==='inside')active='departed';
        update(name+' · '+states[record[3]]);
      });
      b.className='act';b.setAttribute('aria-label',label+' · '+name);item.append(b);
    }
    list.append(item);
  }
}
roles.forEach((b,i)=>b.onclick=()=>{if(role!==i){role=i;active=screens[i][0];draw()}});
q('#reset').onclick=reset;
reset();
