import React,{useEffect,useState} from 'react';import{createRoot}from'react-dom/client';import{supabase}from'./supabase';import'./style.css';
const STAFF=['எல்லாம்','Meenaloshini Raja','Periyannan','Marimuthu','Peter','Neela','Raja'];
function App(){
 if(!supabase)return <main><h1>Zorame CRM</h1><p>Env missing</p></main>;
 const[user,setUser]=useState(null);const[profile,setProfile]=useState(null);const[users,setUsers]=useState([]);const[email,setEmail]=useState('');const[password,setPassword]=useState('');const[rows,setRows]=useState([]);const[msg,setMsg]=useState('');const[tab,setTab]=useState('today');const[staff,setStaff]=useState('எல்லாம்');const[q,setQ]=useState('');
 const[form,setForm]=useState({name:'',phone:'',place:'',product:'',category:'B2C',source:'WhatsApp',staff:'',follow_up:'',notes:'',status:'new',quoted_amount:''});
 useEffect(()=>{supabase.auth.getSession().then(({data})=>setUser(data.session?.user||null));const{data}=supabase.auth.onAuthStateChange((_,s)=>setUser(s?.user||null));return()=>data.subscription.unsubscribe()},[]);
 useEffect(()=>{if(user)init()},[user]);
 async function init(){
  let{data}=await supabase.from('profiles').select('*').eq('id',user.id).single();
  if(!data){const{data:all}=await supabase.from('profiles').select('id');const role=(!all||all.length===0)?'owner':'staff';await supabase.from('profiles').upsert({id:user.id,email:user.email,role});data={id:user.id,email:user.email,role}}
  setProfile(data);load();if(data.role==='owner'||data.role==='admin')loadUsers();
 }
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
 {tab==='accounts'&&<section><article><b>Accounts</b><br/>Daily pending follow-up இங்க வரும். Monthly checklist: 1st populate, GSTR-1 by 5th, tax filing tick.</article></section>}
 {tab==='stock'&&<section><article><b>Stock</b><br/>Storekeeper stock update + sales invoice cross-check இங்க வரும்.</article></section>}
 {tab==='team'&&<section>{isAdmin?users.map(u=><article key={u.id}>{u.email} <select value={u.role} onChange={e=>setRole(u.id,e.target.value)}><option>owner</option><option>admin</option><option>staff</option><option>storekeeper</option><option>accounts</option></select></article>):<article>Admin மட்டும் roles மாத்த முடியும்</article>}</section>}
 {tab==='guide'&&<section><article><b>வழிமுறை</b><br/>1. இன்று tab-ல follow-up customers<br/>2. Call / WhatsApp button<br/>3. Status மாத்துங்க<br/>4. + Add-ல புது customer</article></section>}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);
