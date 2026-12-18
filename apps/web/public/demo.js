const groups=[
['Visitors','Visitor check-in','Approve a visitor at the gate, then mark their departure.',['Waiting','Inside','Checked out'],['Check in','Check out'],[['Courier delivery','A-204 · Main gate'],['Plumber','B-101 · Service gate'],['Guest','C-302 · Main gate',1]]],
['Maintenance','Maintenance payments','Record a sample payment to update the outstanding balance. No money changes hands.',['Due','Paid'],['Mark paid'],[['A-204','₹2,400 · Monthly maintenance'],['B-101','₹2,400 · Monthly maintenance'],['C-302','₹2,400 · Monthly maintenance',1]]],
['Complaints','Resident complaints','Move a request from the queue to maintenance, then mark it resolved.',['Open','In progress','Resolved'],['Assign team','Resolve'],[['Leaking tap','Block B · Garden'],['Lift light flickering','Block A · Lift 2',1],['Loose railing','Block C · Terrace',2]]],
['Facilities','Facility bookings','Confirm a reservation or cancel a confirmed slot.',['Requested','Confirmed','Cancelled'],['Confirm','Cancel booking'],[['Clubhouse','Saturday · 4–6 pm · A-204'],['Badminton court','Sunday · 8–9 am · B-101'],['Community hall','Sunday · 6–8 pm · C-302',1]]]
];
const q=s=>document.querySelector(s);
let active=0,state;
function reset(){state=groups.map(g=>g[5].map(r=>r[2]||0));active=0;draw()}
function draw(note=''){
q('nav').replaceChildren();
groups.forEach(([label],i)=>{
 const count=state[i].filter(n=>i===2?n<2:n===0).length;
 const button=document.createElement('button');
 button.innerHTML=label+'<strong>'+[count+' waiting','₹'+(count*2400).toLocaleString('en-IN')+' due',count+' active',count+' pending'][i]+'</strong>';
 button.setAttribute('aria-pressed',i===active);
 button.onclick=()=>{active=i;draw();q('nav').children[i].focus({preventScroll:true})};q('nav').append(button)
});
const [,title,hint,labels,actions,rows]=groups[active];
q('h2').textContent=title;q('#hint').textContent=hint;q('#notice').textContent=note;
q('#list').replaceChildren();
rows.forEach(([name,detail],i)=>{
 const n=state[active][i],row=document.createElement('div');row.className='item';
 row.innerHTML='<div><b>'+name+'</b><small>'+detail+'</small></div><span class="status '+(n?'done':'')+'">'+labels[n]+'</span>';
 if(actions[n]){
 const btn=document.createElement('button');btn.className='act';btn.textContent=actions[n];btn.setAttribute('aria-label',actions[n]+' · '+name);
 btn.onclick=()=>{state[active][i]++;draw(name+' · '+labels[n+1]);(q('#list').children[i].querySelector('button')||q('nav').children[active]).focus({preventScroll:true})};row.append(btn)}
 q('#list').append(row)
})
}
q('#reset').onclick=reset;reset();
