import React,{useEffect,useState} from 'react';import{createRoot}from'react-dom/client';import{supabase}from'./supabase';import'./style.css';
function App(){
 if(!supabase)return <main><h1>Zorame CRM</h1><p>Env missing</p></main>;
 const[user,setUser]=useState(null);const[profile,setProfile]=useState(null);const[users,setUsers]=useState([]);const[email,setEmail]=useState('');const[password,setPassword]=useState('');const[rows,setRows]=useState([]);const[msg,setMsg]=useState('');
 const[form,setForm]=useState({name:'',phone:'',place:'',product:'',category:'B2C',source:'WhatsApp',staff:'',follow_up:'',notes:''});
 useEffect(()=>{supabase.auth.getSession().then(({data})=>setUser(data.session?.user||null));const{data}=supabase.auth.onAuthStateChange((_,s)=>setUser(s?.user||null));return()=>data.subscription.unsubscribe()},[]);
 useEffect(()=>{if(user)init()},[user]);
 async function init(){
  let{data}=await supabase.from('profiles').select('*').eq('id',user.id).single();
  if(!data){const{data:all}=await supabase.from('profiles').select('id');const role=(!all||all.length===0)?'owner':'staff';await supabase.from('profiles').insert({id:user.id,email:user.email,role});data={id:user.id,email:user.email,role}}
  setProfile(data);load();if(data.role==='owner'||data.role==='admin')loadUsers();
 }
 async function loadUsers(){const{data}=await supabase.from('profiles').select('*').order('created_at');setUsers(data||[])}
 async function setRole(id,role){const{error}=await supabase.from('profiles').update({role}).eq('id',id);if(error)setMsg(error.message);else loadUsers()}
 async function load(){const{data,error}=await supabase.from('customers').select('*').order('created_at',{ascending:false});if(error)setMsg(error.message);else setRows(data)}
 async function login(e){e.preventDefault();const{error}=await supabase.auth.signInWithPassword({email,password});if(error)setMsg(error.message)}
 async function signup(){if(!email||!password){setMsg('Email password podunga');return}setMsg('Creating...');const{data,error}=await supabase.auth.signUp({email,password});if(error)setMsg(error.message);else if(data.session)setMsg('Account created, login aayachu');else setMsg('Account created. Ippo Login click pannunga.')}
 async function add(e){e.preventDefault();const{error}=await supabase.from('customers').insert({...form,follow_up:form.follow_up||null,created_by:user.id});if(error)setMsg(error.message);else{setForm({...form,name:'',phone:'',place:'',product:'',notes:''});load()}}
 if(!user)return <main className="login"><h1>Zorame CRM</h1><p>Staff login</p><form onSubmit={login}><input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required/><input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required/><button>Login</button><button type="button" onClick={signup}>Create Account</button></form><p>{msg}</p></main>;
 const isAdmin=profile&&(profile.role==='owner'||profile.role==='admin');
 return <main><header><h1>Zorame CRM</h1><span>{user.email} ({profile?.role})</span><button onClick={()=>supabase.auth.signOut()}>Logout</button></header>
 {isAdmin&&<section><h2>Admin - User Roles</h2>{users.map(u=><article key={u.id}>{u.email} <select value={u.role} onChange={e=>setRole(u.id,e.target.value)}><option>owner</option><option>admin</option><option>staff</option><option>storekeeper</option><option>accounts</option></select></article>)}</section>}
 <form className="grid" onSubmit={add}>{['name','phone','place','product','staff'].map(k=><input key={k} placeholder={k} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} required={k==='name'||k==='phone'}/>)}
 <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>Fabricator</option><option>B2B</option><option>B2C</option></select>
 <select value={form.source} onChange={e=>setForm({...form,source:e.target.value})}><option>WhatsApp</option><option>IndiaMART</option><option>Google</option><option>Walk-in</option><option>Call</option></select>
 <input type="date" value={form.follow_up} onChange={e=>setForm({...form,follow_up:e.target.value})}/><textarea placeholder="Call notes" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/><button>Add Customer</button></form><p>{msg}</p>
 <section>{rows.map(r=><article key={r.id}><b>{r.name}</b> {r.phone}<br/>{r.category} · {r.source} · {r.product}<br/>{r.place} · {r.staff} · {r.follow_up||'-'}<br/>{r.notes}</article>)}</section></main>
}
createRoot(document.getElementById('root')).render(<App/>);
