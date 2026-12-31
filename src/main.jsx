import React,{useEffect,useState} from 'react';import{createRoot}from'react-dom/client';import{supabase}from'./supabase';import'./style.css';
const ACC=[['தினசரி 9:30 AM - மங்கை & தீபா',[['d1','Accounts General List','Cash/Bank, petty cash, pending accounts list'],['d2','Vehicle Report','Odometer, diesel, driver bata, trip sheet'],['d3','Bill Entry (Sales & Purchase)','Sales bills, purchase bills, expense vouchers entry'],['d4','Inventory Entry','UPVC, PUF, polycarbonate, screw, gutter stock update'],['d5','Bill Cross-Check','Sq.m/feet, rate, GST%, delivery challan check']]],['வாராந்திர - Saturday 10:00 AM',[['w1','15 Vendor Ledger வாங்குதல்','Ledger statement collect'],['w2','Ledger Balance Check','Opening & closing balance match'],['w3','Mismatch Note','Debit/credit note pending update']]],['மாதாந்திர Tax & GST',[['m1','1-5 Bank & Purchase Close','Bank reconciliation, bills final'],['m2','6-10 GSTR-1 Filing','11-ம் தேதிக்குள் file'],['m3','11-15 GSTR-2B ITC Check','Missed bills supplier follow-up'],['m4','16-19 GSTR-3B & GST Pay','20-ம் தேதிக்குள் pay + file'],['m5','20-25 TDS Check','Rent/contractor/professional TDS, auditor data'],['m6','26-30 Monthly Report','P&L, receivables/payables report']]]];
const STAFF=['எல்லாம்','Meenaloshini Raja','Periyannan','Marimuthu','Peter','Neela','Raja'];
function App(){
 if(!supabase)return <main><h1>Zorame CRM</h1><p>Env missing</p></main>;
 const[user,setUser]=useState(null);const[profile,setProfile]=useState(null);const[users,setUsers]=useState([]);const[email,setEmail]=useState('');const[password,setPassword]=useState('');const[rows,setRows]=useState([]);const[msg,setMsg]=useState('');const[tab,setTab]=useState('today');const[staff,setStaff]=useState('எல்லாம்');const[q,setQ]=useState('');const[checks,setChecks]=useState({});const[coll,setColl]=useState('');const[stock,setStock]=useState([]);const[sq,setSq]=useState('');const[cat,setCat]=useState('upvc');const[rain,setRain]=useState([]);
 const[form,setForm]=useState({name:'',phone:'',place:'',product:'',category:'B2C',source:'WhatsApp',staff:'',follow_up:'',notes:'',status:'new',quoted_amount:''});
 useEffect(()=>{supabase.auth.getSession().then(({data})=>setUser(data.session?.user||null));const{data}=supabase.auth.onAuthStateChange((_,s)=>setUser(s?.user||null));return()=>data.subscription.unsubscribe()},[]);
 useEffect(()=>{if(user)init()},[user]);
 async function init(){
  let{data}=await supabase.from('profiles').select('*').eq('id',user.id).single();
  if(!data){const{data:all}=await supabase.from('profiles').select('id');const role=(!all||all.length===0)?'owner':'staff';await supabase.from('profiles').upsert({id:user.id,email:user.email,role});data={id:user.id,email:user.email,role}}
  setProfile(data);load();loadChecks();loadStock();loadRain();if(data.role==='owner'||data.role==='admin')loadUsers();
 }
 async function loadChecks(){const{data}=await supabase.from('checklist').select('*');const o={};(data||[]).forEach(r=>o[r.id]=r.done);setChecks(o)}
 async function tick(id){const v=!checks[id];setChecks({...checks,[id]:v});await supabase.from('checklist').upsert({id,done:v,done_by:user.email,updated_at:new Date().toISOString()})}
 async function loadStock(){try{const r=await fetch('https://docs.google.com/spreadsheets/d/1SBUuaBjX0NcrLGtzk-YQO5NEGa1zPWsvKofganV0RhA/gviz/tq?tqx=out:csv&sheet=Dec%20Stock-2026');const t=await r.text();const lines=t.split('\n').slice(1);const rows=lines.map(l=>{const c=l.match(/("([^"]|"")*"|[^,]*)/g).map(x=>x.replace(/^"|"$/g,'').replace(/""/g,'"'));const move=c.slice(7,38).reduce((a,v)=>a+(parseFloat(v)||0),0);return{name:c[3],unit:c[4],open:parseFloat(c[6])||0,bal:(parseFloat(c[6])||0)+move}}).filter(x=>x.name);setStock(rows)}catch(e){}}
 async function loadRain(){try{const r=await fetch('https://docs.google.com/spreadsheets/d/1SBUuaBjX0NcrLGtzk-YQO5NEGa1zPWsvKofganV0RhA/gviz/tq?tqx=out:csv&sheet=Dec%20-Thoovanam');const t=await r.text();const rows=t.split('\n').slice(1).map(l=>{const c=l.split(',').map(x=>x.replace(/^"|"$/g,''));return{model:c[0],name:c[1],qty:c[2],cl:c[3]}}).filter(x=>x.name&&x.model!=='TOTAL');setRain(rows)}catch(e){}}
 async function loadUsers(){const{data}=await supabase.from('profiles').select('*').order('created_at');setUsers(data||[])}
 async function setRole(id,role){await supabase.from('profiles').update({role}).eq('id',id);loadUsers()}
 async function load(){const{data,error}=await supabase.from('customers').select('*').order('follow_up',{ascending:true});if(error)setMsg(error.message);else setRows(data||[])}
 async function login(e){e.preventDefault();const{error}=await supabase.auth.signInWithPassword({email,password});if(error)setMsg(error.message)}
 async function signup(){if(!email||!password){setMsg('Email password podunga');return}const{data,error}=await supabase.auth.signUp({email,password});if(error)setMsg(error.message);else setMsg(data.session?'Account created':'Account created. Login click pannunga.')}
 async function add(e){e.preventDefault();const{error}=await supabase.from('customers').insert({...form,follow_up:form.follow_up||null,quoted_amount:form.quoted_amount||null,created_by:user.id});if(error)setMsg(error.message);else{setMsg('Customer add aayachu');load()}}
 async function setStatus(r,status){await supabase.from('customers').update({status}).eq('id',r.id);load()}
 if(!user)return <main className="login"><div className="logo">ZORAME</div><h1>Zorame CRM</h1><p>Staff login</p><form onSubmit={login}><input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required/><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required/><button>Login</button><button type="button" className="ghost" onClick={signup}>Create Account</button></form><p className="msg">{msg}</p></main>;
 const today=new Date().toISOString().slice(0,10);
 const due=rows.filter(r=>r.follow_up&&r.follow_up<=today&&!['lost','delivered'].includes(r.status));
 const confirmed=rows.filter(r=>r.status==='confirmed');
 const quotePending=rows.filter(r=>r.status==='quotation').reduce((s,r)=>s+(Number(r.quoted_amount)||0),0);
 let list=tab==='today'?due:rows;
 if(staff!=='எல்லாம்')list=list.filter(r=>(r.staff||'').includes(staff.split(' ')[0]));
 if(q)list=list.filter(r=>JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
 const isAdmin=profile&&(profile.role==='owner'||profile.role==='admin');
 return <main>
 <header><div><div className="logo">ZORAME</div><h1>Zorame CRM</h1><small>{user.email} ({profile?.role})</small></div><button className="ghost" onClick={()=>supabase.auth.signOut()}>Logout</button></header>
 <section className="stats">
  <div className="stat orange"><b>{due.length}</b><span>இன்று Follow-up</span></div>
  <div className="stat"><b>{rows.length}</b><span>மொத்த Customers</span></div>
  <div className="stat green"><b>{confirmed.length}</b><span>Order Confirm</span></div>
  <div className="stat navy"><b>₹{quotePending.toLocaleString('en-IN')}</b><span>Quotation Pending</span></div>
 </section>
 <nav className="tabs">{[['today','இன்று'],['customers','Customers'],['add','+ Add'],['accounts','Accounts'],['stock','Stock'],['team','Team'],['guide','Guide']].map(([k,l])=><button key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{l}</button>)}</nav>
 {(tab==='today'||tab==='customers')&&<>
  <div className="chips">{STAFF.map(s=><button key={s} className={staff===s?'on':''} onClick={()=>setStaff(s)}>{s}</button>)}</div>
  <input className="search" placeholder="Search name / phone / product" value={q} onChange={e=>setQ(e.target.value)}/>
  <p className="msg">{msg}</p>
  <section>{list.map(r=><article key={r.id}>
   <div className="row"><b>{r.name}</b><span className={"badge "+r.status}>{r.status||'new'}</span></div>
   <div>{r.phone} {r.place?'· '+r.place:''}</div>
   <div>{r.product} {r.quoted_amount?'· ₹'+Number(r.quoted_amount).toLocaleString('en-IN'):''}</div>
   <div className="muted">{r.staff} · {r.category} · {r.source} · Follow-up: {r.follow_up||'-'}</div>
   <div className="muted">{r.notes}</div>
   <div className="actions">
    {r.phone&&<a href={"tel:"+r.phone.replace(/[^0-9+]/g,'')}>📞 Call</a>}
    {r.phone&&<a target="_blank" href={"https://wa.me/"+r.phone.replace(/[^0-9]/g,'')}>WhatsApp</a>}
    <select value={r.status||'new'} onChange={e=>setStatus(r,e.target.value)}><option>new</option><option>followup</option><option>quotation</option><option>confirmed</option><option>delivered</option><option>lost</option></select>
   </div>
  </article>)}{list.length===0&&<article>இன்று follow-up இல்லை</article>}</section>
 </>}
 {tab==='add'&&<form className="grid" onSubmit={add}>{['name','phone','place','product','staff','quoted_amount'].map(k=><input key={k} placeholder={k} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} required={k==='name'||k==='phone'}/>)}
 <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>Fabricator</option><option>B2B</option><option>B2C</option></select>
 <select value={form.source} onChange={e=>setForm({...form,source:e.target.value})}><option>WhatsApp</option><option>IndiaMART</option><option>Google</option><option>Walk-in</option><option>Call</option></select>
 <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>new</option><option>followup</option><option>quotation</option><option>confirmed</option><option>delivered</option><option>lost</option></select>
 <input type="date" value={form.follow_up} onChange={e=>setForm({...form,follow_up:e.target.value})}/><textarea placeholder="Call notes" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/><button>Add Customer</button><p className="msg">{msg}</p></form>}
 {tab==='accounts'&&<section><article><b>Accounts Team - மங்கை & தீபா</b><br/>மாலை 6:30-க்குள் daily task complete பண்ணணும். இல்லைனா Owner alert.</article>
{ACC.map(([h,items])=><div key={h}><h3>{h}</h3>{items.map(([id,t,d])=><article key={id}><label><input type="checkbox" checked={!!checks[id]} onChange={()=>tick(id)}/> <b>{t}</b></label><br/><span className="muted">{d}</span></article>)}</div>)}
<article><b>Collection Target</b><br/>Outstanding-ல குறைந்தது 35% collection<br/><input placeholder="Collection %" value={coll} onChange={e=>setColl(e.target.value)}/><br/><b>{coll>=46?'+35 Points - Super Performer':coll>=36?'+20 Points':coll>=35?'+10 Points - Target Complete':coll?'0 Points - Manager Review':''}</b><br/><span className="muted">Daily + Saturday checklist 100% முடிச்சா வாரம் +5 Bonus Points</span></article></section>}
 {tab==='stock'&&<section><div>{[['upvc','UPVC'],['alu','Screw Aluminium'],['zinc','Screw Zinc']].map(([k,l])=><button key={k} onClick={()=>setCat(k)}>{l}</button>)}</div>{cat==='upvc'&&<><h3>UPVC Sheet Stock</h3><table style={{width:'100%',borderCollapse:'collapse',textAlign:'center'}}><thead><tr><th>Size</th><th style={{background:'#f97316',color:'#fff'}}>O Red</th><th style={{background:'#6b7280',color:'#fff'}}>D Grey</th><th style={{background:'#dc2626',color:'#fff'}}>CH Rend</th></tr></thead><tbody>{[[6,'',50,''],[8,'',100,''],[10,'',150,''],[12,'',150,''],[14,'',100,''],[15.75,'','',''],[16.5,'',100,''],[18,'','',''],[20,50,'',''],[22,50,'',''],['Top R',200,200,''],['Side R',100,100,''],['S End',10,10,''],['T End',10,10,''],['3 way',6,6,''],['4 Way','','',''],['Cap','','','']].map((r,i)=><tr key={i}><td>{r[0]}</td><td style={{background:'#ffedd5'}}>{r[1]}</td><td style={{background:'#e5e7eb'}}>{r[2]}</td><td style={{background:'#fee2e2'}}>{r[3]}</td></tr>)}</tbody></table></>}{cat==='alu'&&<><h3>Aluminium Self Screw Stock</h3><table style={{width:'100%',borderCollapse:'collapse'}}><tbody>{[["ALUMINIUM SELF SCREW Needle Point Screws 20MM", 0], ["ALUMINIUM SELF SCREW 20 MM 3/4\"", 25470], ["ALUMINIUM SELF SCREW 25 MM 1\"", 11300], ["ALUMINIUM SELF SCREW 35 MM 1 1/2\"", 7450], ["ALUMINIUM SELF SCREW 45 MM 1 3/4\"", 9900], ["ALUMINIUM SELF SCREW 55 MM 2\" (DT)", 7615], ["ALUMINIUM SELF SCREW 55 MM 2\" (FT)", 1400], ["ALUMINIUM SELF SCREW 65 MM 2 1/2\" (DT)", 13010], ["ALUMINIUM SELF SCREW 65 MM 2 1/2\" (FT)", 0], ["ALUMINIUM SELF SCREW 75 MM 3\"", 3093], ["ALUMINIUM SELF SCREW 90 MM 3 1/2\"", 2790], ["ALUMINIUM SELF SCREW 100 MM 4\"", 6097], ["ALUMINIUM SELF SCREW 110 MM 4 1/4\"", 0], ["ALUMINIUM SELF SCREW 125 MM 5\"", 2630], ["ALUMINIUM SELF SCREW 150 MM 5\"", 0]].map((r,i)=><tr key={i} style={{background:'#fef9c3'}}><td>{r[0]}</td><td style={{textAlign:'right'}}>{r[1]}</td></tr>)}</tbody></table><h3>Zinc Screw Stock</h3><table style={{width:'100%',borderCollapse:'collapse'}}><tbody>{[["Zinc SELF SCREW 20 MM 3/4\"", 45760], ["Zinc SELF SCREW 20 MM 3/4\" (METAL BONDED WASHER )", 0], ["Zinc SELF SCREW 25 MM 1\"", 24000], ["Zinc SELF SCREW 25 MM 1\" (METAL BONDED WASHER )", 5000], ["Zinc SELF SCREW 35 MM 1 1/2\"", 5650], ["Zinc SELF SCREW 45 MM 1 3/4\"", 0], ["Zinc SELF SCREW 55 MM 2\" (DT)", 610], ["Zinc SELF SCREW 55 MM 2\" (DT) (METAL BONDED WASHER )", 0], ["Zinc SELF SCREW 55 MM 2\" (FT)", 0], ["Zinc SELF SCREW 55 MM 2\" (FT) (METAL BONDED WASHER )", 0], ["Zinc SELF SCREW 65 MM 2\" (FT) DT", 10000], ["Zinc SELF SCREW 65 MM 2\" (FT) (METAL BONDED WASHER", 12], ["Zinc SELF SCREW 75 MM 2\" (FT) FT", 3000]].map((r,i)=><tr key={i} style={{background:'#eff6ff'}}><td>{r[0]}</td><td style={{textAlign:'right'}}>{r[1]}</td></tr>)}</tbody></table></>}{false&&<><h3>Zinc Screw Stock</h3>{stock.filter(x=>x.name.toUpperCase().includes('ZINC')).map((x,i)=><article key={i}><b>{x.name}</b><br/>Stock: <b>{x.bal} {x.unit}</b></article>)}</>}<input placeholder="Item search - PUF / UPVC / screw" value={sq} onChange={e=>setSq(e.target.value)}/>{stock.filter(x=>x.name.toLowerCase().includes(sq.toLowerCase())).slice(0,100).map((x,i)=><article key={i}><b>{x.name}</b><br/>Stock: <b>{x.bal} {x.unit}</b> <span className="muted">Opening {x.open}</span></article>)}</section>}
 {tab==='team'&&<section>{isAdmin?users.map(u=><article key={u.id}>{u.email} <select value={u.role} onChange={e=>setRole(u.id,e.target.value)}><option>owner</option><option>admin</option><option>staff</option><option>storekeeper</option><option>accounts</option></select></article>):<article>Admin மட்டும் roles மாத்த முடியும்</article>}</section>}
 {tab==='guide'&&<section><article><b>வழிமுறை</b><br/>1. இன்று tab-ல follow-up customers<br/>2. Call / WhatsApp button<br/>3. Status மாத்துங்க<br/>4. + Add-ல புது customer</article></section>}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);
