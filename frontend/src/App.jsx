import React, { useEffect, useMemo, useState } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import {
  Wallet, LayoutDashboard, Receipt, Settings, LogOut, Plus,
  ArrowUpRight, ArrowDownRight, Search, Trash2, Edit3,
  PieChart as PieIcon, Target, X, Menu, TrendingUp
} from "lucide-react";
import api from "./api";

const categories = ["Food","Transport","Shopping","Bills","Entertainment","Health","Education","Salary","Other"];

function money(n) {
  return `NPR ${Number(n || 0).toLocaleString("en-NP", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function AuthPage({ mode }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(endpoint, form);
      localStorage.setItem("budget_token", data.token);
      navigate("/dashboard");
    } catch (e) {
      setError(e.response?.data?.message || "Something went wrong");
    } finally { setLoading(false); }
  };

  return <div className="auth-shell">
    <div className="auth-card">
      <div className="brand big"><span className="brand-icon"><Wallet size={23}/></span>Budgetly</div>
      <p className="muted">Take control of every rupee.</p>
      <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="muted">{mode === "login" ? "Sign in to view your finances." : "Start tracking your income and spending."}</p>
      <form onSubmit={submit}>
        {mode === "register" && <label>Name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></label>}
        <label>Email<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label>
        <label>Password<input required minLength="6" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 6 characters"/></label>
        {error && <div className="error">{error}</div>}
        <button className="primary full" disabled={loading}>{loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <p className="switch">{mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
        <button className="link" onClick={()=>navigate(mode==="login"?"/register":"/login")}>{mode==="login"?"Register":"Sign in"}</button>
      </p>
    </div>
  </div>;
}

function Protected({ children }) {
  return localStorage.getItem("budget_token") ? children : <Navigate to="/login" replace />;
}

function Layout({ children, user, refreshUser }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobile, setMobile] = useState(false);
  const logout = () => { localStorage.removeItem("budget_token"); navigate("/login"); };

  const nav = [
    ["/dashboard","Dashboard",LayoutDashboard],
    ["/transactions","Transactions",Receipt],
    ["/settings","Settings",Settings]
  ];

  return <div className="app">
    <aside className={mobile ? "sidebar open" : "sidebar"}>
      <div className="brand"><span className="brand-icon"><Wallet size={20}/></span>Budgetly</div>
      <nav>{nav.map(([path,label,Icon])=><button key={path} className={location.pathname===path?"nav active":"nav"} onClick={()=>{navigate(path);setMobile(false)}}><Icon size={19}/>{label}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="user-mini"><div className="avatar">{user?.name?.[0]?.toUpperCase()}</div><div><b>{user?.name}</b><small>{user?.email}</small></div></div>
        <button className="nav" onClick={logout}><LogOut size={18}/>Log out</button>
      </div>
    </aside>
    {mobile && <div className="overlay" onClick={()=>setMobile(false)}/>}
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobile(true)}><Menu/></button><div><h2>{location.pathname==="/dashboard"?"Overview":location.pathname==="/transactions"?"Transactions":"Settings"}</h2><span className="muted">Manage your personal finances</span></div><button className="avatar top-avatar">{user?.name?.[0]?.toUpperCase()}</button></header>
      <div className="content">{children}</div>
    </main>
  </div>;
}

function Dashboard({ user }) {
  const navigate = useNavigate();
  const [transactions,setTransactions] = useState([]);
  const [budget,setBudget] = useState(user?.monthlyBudget || 0);
  const [month,setMonth] = useState(new Date().toISOString().slice(0,7));
  const [loading,setLoading] = useState(true);

  const load = async()=>{setLoading(true); try {
    const {data}=await api.get("/transactions",{params:{month}});
    setTransactions(data.transactions);
  } finally {setLoading(false)}};
  useEffect(()=>{load()},[month]);

  const stats=useMemo(()=>{
    const income=transactions.filter(t=>t.type==="income").reduce((a,t)=>a+t.amount,0);
    const expense=transactions.filter(t=>t.type==="expense").reduce((a,t)=>a+t.amount,0);
    return {income,expense,balance:income-expense};
  },[transactions]);
  const usage=budget ? Math.min((stats.expense/budget)*100,100) : 0;
  const byCategory=useMemo(()=>{
    const map={}; transactions.filter(t=>t.type==="expense").forEach(t=>map[t.category]=(map[t.category]||0)+t.amount);
    return Object.entries(map).sort((a,b)=>b[1]-a[1]);
  },[transactions]);

  return <div>
    <div className="hero-row"><div><h1>Good day, {user?.name?.split(" ")[0]} 👋</h1><p className="muted">Here's how your money is looking this month.</p></div><button className="primary" onClick={()=>navigate("/transactions?add=1")}><Plus size={18}/> Add transaction</button></div>
    <div className="month-row"><input type="month" value={month} onChange={e=>setMonth(e.target.value)}/></div>
    <div className="stats">
      <Stat title="Total balance" value={money(stats.balance)} icon={Wallet} cls="balance"/>
      <Stat title="Income" value={money(stats.income)} icon={ArrowUpRight} cls="income"/>
      <Stat title="Expenses" value={money(stats.expense)} icon={ArrowDownRight} cls="expense"/>
      <Stat title="Monthly budget" value={money(budget)} icon={Target} cls="budget"/>
    </div>
    <div className="grid-two">
      <section className="panel"><div className="panel-head"><div><h3>Budget progress</h3><span className="muted">Your spending this month</span></div><b>{Math.round(usage)}%</b></div><div className="progress"><span style={{width:`${usage}%`}}/></div><div className="budget-foot"><span>{money(stats.expense)} spent</span><span>{money(Math.max(budget-stats.expense,0))} remaining</span></div></section>
      <section className="panel"><div className="panel-head"><div><h3>Spending by category</h3><span className="muted">Where your money goes</span></div><PieIcon size={20}/></div>{byCategory.length?byCategory.slice(0,5).map(([cat,val])=><div className="cat-row" key={cat}><span>{cat}</span><div className="cat-bar"><i style={{width:`${stats.expense?val/stats.expense*100:0}%`}}/></div><b>{money(val)}</b></div>):<Empty text="No expenses this month."/>}</section>
    </div>
    <section className="panel"><div className="panel-head"><div><h3>Recent transactions</h3><span className="muted">Your latest activity</span></div><button className="link" onClick={()=>navigate("/transactions")}>View all</button></div>
      {loading?<div className="loading">Loading...</div>:transactions.slice(0,6).map(t=><TransactionRow key={t._id} t={t}/>)}{!transactions.length&&!loading&&<Empty text="No transactions yet."/>}
    </section>
  </div>;
}

function Stat({title,value,icon:Icon,cls}){return <div className={`stat ${cls}`}><div><span className="muted">{title}</span><h2>{value}</h2></div><div className="stat-icon"><Icon size={21}/></div></div>}

function TransactionRow({t,onEdit,onDelete}){return <div className="transaction"><div className={`tx-icon ${t.type}`} >{t.type==="income"?<ArrowUpRight size={18}/>:<ArrowDownRight size={18}/>}</div><div className="tx-info"><b>{t.title}</b><span>{t.category} · {new Date(t.date).toLocaleDateString()}</span></div><strong className={t.type}>{t.type==="income"?"+":"-"}{money(t.amount)}</strong>{onEdit&&<div className="row-actions"><button onClick={()=>onEdit(t)}><Edit3 size={16}/></button><button onClick={()=>onDelete(t._id)}><Trash2 size={16}/></button></div>}</div>}

function Transactions(){
  const [items,setItems]=useState([]),[filter,setFilter]=useState({search:"",type:"",category:"",month:new Date().toISOString().slice(0,7)}),[modal,setModal]=useState(false),[editing,setEditing]=useState(null);
  const load=async()=>{const {data}=await api.get("/transactions",{params:filter});setItems(data.transactions)};
  useEffect(()=>{load()},[filter.type,filter.category,filter.month]);
  const remove=async(id)=>{if(confirm("Delete this transaction?")){await api.delete(`/transactions/${id}`);load()}};
  return <div><div className="hero-row"><div><h1>Transactions</h1><p className="muted">Track every income and expense.</p></div><button className="primary" onClick={()=>{setEditing(null);setModal(true)}}><Plus size={18}/> Add transaction</button></div>
    <section className="panel"><div className="filters"><div className="search"><Search size={18}/><input placeholder="Search transactions..." value={filter.search} onChange={e=>setFilter({...filter,search:e.target.value})} onKeyDown={e=>e.key==="Enter"&&load()}/></div><select value={filter.type} onChange={e=>setFilter({...filter,type:e.target.value})}><option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option></select><select value={filter.category} onChange={e=>setFilter({...filter,category:e.target.value})}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select><input type="month" value={filter.month} onChange={e=>setFilter({...filter,month:e.target.value})}/></div>
      {items.map(t=><TransactionRow key={t._id} t={t} onEdit={(x)=>{setEditing(x);setModal(true)}} onDelete={remove}/>)}{!items.length&&<Empty text="No matching transactions."/>}
    </section>
    {modal&&<TransactionModal transaction={editing} close={()=>setModal(false)} saved={()=>{setModal(false);load()}}/>}
  </div>
}

function TransactionModal({transaction,close,saved}){
 const [form,setForm]=useState(transaction?{...transaction,date:new Date(transaction.date).toISOString().slice(0,10)}:{title:"",amount:"",type:"expense",category:"Food",date:new Date().toISOString().slice(0,10)});
 const submit=async e=>{e.preventDefault(); if(transaction) await api.put(`/transactions/${transaction._id}`,form); else await api.post("/transactions",form); saved()};
 return <div className="modal-bg"><div className="modal"><div className="modal-head"><h2>{transaction?"Edit":"Add"} transaction</h2><button onClick={close}><X/></button></div><form onSubmit={submit}><label>Title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Groceries"/></label><div className="form-grid"><label>Amount<input required type="number" min="0" step="0.01" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label><label>Type<select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="expense">Expense</option><option value="income">Income</option></select></label></div><div className="form-grid"><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Date<input type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label></div><div className="modal-actions"><button type="button" className="secondary" onClick={close}>Cancel</button><button className="primary">{transaction?"Save changes":"Add transaction"}</button></div></form></div></div>
}

function SettingsPage({user,onUser}){
 const [budget,setBudget]=useState(user.monthlyBudget||0),[msg,setMsg]=useState("");
 const save=async()=>{const {data}=await api.put("/budget",{monthlyBudget:Number(budget)});onUser({...user,monthlyBudget:data.monthlyBudget});setMsg("Budget updated successfully.")};
 return <div><div className="hero-row"><div><h1>Settings</h1><p className="muted">Customize your budget tracker.</p></div></div><section className="panel settings"><h3>Monthly budget</h3><p className="muted">Set the maximum amount you want to spend each month.</p><div className="setting-form"><div className="money-input"><span>NPR</span><input type="number" min="0" value={budget} onChange={e=>setBudget(e.target.value)}/></div><button className="primary" onClick={save}>Save budget</button></div>{msg&&<div className="success">{msg}</div>}</section><section className="panel"><h3>Account</h3><div className="account"><div className="avatar large">{user.name?.[0]?.toUpperCase()}</div><div><b>{user.name}</b><p className="muted">{user.email}</p></div></div></section></div>
}

function Empty({text}){return <div className="empty"><TrendingUp size={30}/><p>{text}</p></div>}

function App(){
 const [user,setUser]=useState(null),[checking,setChecking]=useState(true);
 useEffect(()=>{if(localStorage.getItem("budget_token")) api.get("/auth/me").then(r=>setUser(r.data.user)).catch(()=>localStorage.removeItem("budget_token")).finally(()=>setChecking(false)); else setChecking(false)},[]);
 if(checking)return <div className="loading full-screen">Loading Budgetly...</div>;
 return <Routes>
   <Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/>
   <Route path="*" element={<Protected><Layout user={user}>{<Routes><Route path="/dashboard" element={<Dashboard user={user}/>}/><Route path="/transactions" element={<Transactions/>}/><Route path="/settings" element={<SettingsPage user={user} onUser={setUser}/>}/><Route path="*" element={<Navigate to="/dashboard" replace/>}/></Routes>}</Layout></Protected>}/>
 </Routes>
}
export default App;
