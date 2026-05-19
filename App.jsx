import { useState, useEffect } from "react";

const PINK = "#C8405A";
const PINK_LIGHT = "#F9E8EC";
const PINK_MID = "#E8748A";
const BORDER = "#F2D0D8";

const CATALOG = [
  { cat: "Gel Manos y Pies", items: [
    { id:"g1", name:"Gel 1 Tono", price:150 },
    { id:"g2", name:"Gel 3 Tonos", price:190 },
    { id:"g3", name:"Gel 5 Tonos", price:220 },
    { id:"g4", name:"Vitamina", price:70 },
  ]},
  { cat: "Gel con Diseño", items: [
    { id:"gd1", name:"Gel Diseño French", price:250 },
    { id:"gd2", name:"Gel Diseño (a partir de)", price:300 },
    { id:"gd3", name:"Vitamina", price:70 },
  ]},
  { cat: "Acrílico", items: [
    { id:"a1", name:"Acrílico Natural", price:400 },
    { id:"a2", name:"Acrílico 1-2 Tonos", price:450 },
    { id:"a3", name:"Acrílico 3 Tonos", price:490 },
    { id:"a4", name:"Acrílico 5 Tonos", price:500 },
  ]},
  { cat: "Baño de Acrílico", items: [
    { id:"ba1", name:"Baño Natural", price:300 },
    { id:"ba2", name:"Baño 1 Tono", price:350 },
    { id:"ba3", name:"Baño Diseño (a partir de)", price:390 },
  ]},
  { cat: "Acrílico con Diseño", items: [
    { id:"ad1", name:"Acrílico con Diseño (a partir de)", price:550 },
    { id:"ad2", name:"Acrílico French", price:550 },
  ]},
  { cat: "Rubber – Nivelación", items: [
    { id:"rn1", name:"Rubber Natural", price:300 },
    { id:"rn2", name:"Rubber 1-2 Tonos", price:380 },
    { id:"rn3", name:"Rubber Diseño (a partir de)", price:430 },
  ]},
  { cat: "Rubber – Retoque", items: [
    { id:"rr1", name:"Rubber Retoque Natural", price:250 },
    { id:"rr2", name:"Rubber Retoque 1-2 Tonos", price:300 },
    { id:"rr3", name:"Rubber Retoque Diseño (a partir de)", price:380 },
  ]},
  { cat: "Retoque Acrílico", items: [
    { id:"rt1", name:"Retoque Acrílico Natural", price:350 },
    { id:"rt2", name:"Retoque Acrílico 1-2 Tonos", price:400 },
    { id:"rt3", name:"Retoque Acrílico 5 Tonos", price:450 },
    { id:"rt4", name:"Retoque Acrílico con Diseño", price:500 },
  ]},
  { cat: "Pedicure y Manicure", items: [
    { id:"pm1", name:"Pedicure Jelly Gel Liso Pies", price:450 },
    { id:"pm2", name:"Pedicure Jelly Manos y Pies", price:550 },
    { id:"pm3", name:"Jelly Spa sin Pedi + Gel Liso Pies", price:300 },
    { id:"pm4", name:"Manicure Gel Liso", price:350 },
    { id:"pm5", name:"Manicure sin Gel", price:200 },
    { id:"pm6", name:"Acripie Completo", price:450 },
  ]},
  { cat: "Retiros", items: [
    { id:"r1", name:"Retiro Gel", price:70 },
    { id:"r2", name:"Retiro Acrílico / Polygel / Press On", price:130 },
    { id:"r3", name:"Retiro Rubber", price:100 },
  ]},
  { cat: "Piedras y Stickers", items: [
    { id:"ps1", name:"Piedra Chica", price:5 },
    { id:"ps2", name:"Piedra Grande", price:10 },
    { id:"ps3", name:"Sticker", price:15 },
  ]},
];

const ALL_SERVICES = CATALOG.flatMap(c => c.items.map(i => ({ ...i, cat: c.cat })));
const PAY_METHODS = ["Efectivo", "Transferencia", "Tarjeta"];
const DEFAULT_MANIS = [
  { id:"m1", name:"Manicurista 1", commission:10, goal:3500, color:"#C8405A" },
  { id:"m2", name:"Manicurista 2", commission:10, goal:3500, color:"#E8748A" },
  { id:"m3", name:"Manicurista 3", commission:10, goal:3500, color:"#9B3F72" },
];

const fmt = n => `$${Math.round(n).toLocaleString("es-MX")}`;
const todayStr = () => new Date().toISOString().split("T")[0];
const fmtDate = d => new Date(d + "T12:00:00").toLocaleDateString("es-MX", { weekday:"short", day:"numeric", month:"short" });

function Pill({ label, active, onClick, color }) {
  return (
    <button onClick={onClick} style={{
      padding:"6px 14px", borderRadius:20,
      border:`1px solid ${active ? (color||PINK) : BORDER}`,
      background: active ? (color||PINK) : "white",
      color: active ? "white" : "#888",
      fontSize:12, cursor:"pointer", fontWeight: active ? 700 : 400, whiteSpace:"nowrap",
    }}>{label}</button>
  );
}

function Card({ children, style }) {
  return (
    <div style={{ background:"white", border:`1px solid ${BORDER}`, borderRadius:12, padding:"14px 16px", ...style }}>
      {children}
    </div>
  );
}

function Label({ children }) {
  return <div style={{ fontSize:10, color:"#bbb", letterSpacing:1.5, textTransform:"uppercase", marginBottom:7 }}>{children}</div>;
}

export default function App() {
  const [tab, setTab] = useState("add");
  const [entries, setEntries] = useState([]);
  const [manis, setManis] = useState(DEFAULT_MANIS);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  const [maniId, setManiId] = useState("");
  const [catIdx, setCatIdx] = useState(0);
  const [svcId, setSvcId] = useState(null);
  const [isManual, setIsManual] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualPrice, setManualPrice] = useState("");
  const [pay, setPay] = useState("Efectivo");
  const [tip, setTip] = useState("");
  const [client, setClient] = useState("");
  const [editManiIdx, setEditManiIdx] = useState(null);
  const [newManiName, setNewManiName] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [er, mr] = await Promise.all([
          window.storage.get("jcnails-entries").catch(() => null),
          window.storage.get("jcnails-manis").catch(() => null),
        ]);
        if (er?.value) setEntries(JSON.parse(er.value));
        if (mr?.value) setManis(JSON.parse(mr.value));
      } catch {}
      setLoading(false);
    })();
  }, []);

  async function persist(ne, nm) {
    try {
      if (ne !== undefined) await window.storage.set("jcnails-entries", JSON.stringify(ne));
      if (nm !== undefined) await window.storage.set("jcnails-manis", JSON.stringify(nm));
    } catch {}
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  const todaySvcs = CATALOG[catIdx]?.items || [];
  const selSvc = ALL_SERVICES.find(s => s.id === svcId);

  function addEntry() {
    if (!maniId) return alert("Selecciona una manicurista");
    const nm = isManual ? manualName.trim() : selSvc?.name;
    const pr = isManual ? parseFloat(manualPrice) : selSvc?.price;
    if (!nm || !pr || isNaN(pr)) return alert("Completa servicio y precio");
    const entry = {
      id: Date.now(), date: todayStr(), ts: new Date().toISOString(),
      maniId, service: nm, cat: isManual ? "Otro" : CATALOG[catIdx].cat,
      price: pr, pay, tip: parseFloat(tip) || 0, client: client.trim(),
    };
    const next = [entry, ...entries];
    setEntries(next); persist(next, undefined);
    setSvcId(null); setTip(""); setClient(""); setManualName(""); setManualPrice("");
  }

  function delEntry(id) {
    const next = entries.filter(e => e.id !== id);
    setEntries(next); persist(next, undefined);
  }

  const getMani = id => manis.find(m => m.id === id) || { name:"Desconocida", color:"#aaa", commission:10 };

  const today = todayStr();
  const todayEnt = entries.filter(e => e.date === today);
  const todayTotal = todayEnt.reduce((s, e) => s + e.price, 0);
  const todayTips = todayEnt.reduce((s, e) => s + e.tip, 0);
  const todayByPay = PAY_METHODS.map(m => ({ m, total: todayEnt.filter(e => e.pay === m).reduce((s, e) => s + e.price, 0) }));

  const dateGroups = {};
  entries.forEach(e => { if (!dateGroups[e.date]) dateGroups[e.date] = []; dateGroups[e.date].push(e); });
  const sortedDates = Object.keys(dateGroups).sort((a, b) => b.localeCompare(a));

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"80vh", color:PINK, fontFamily:"sans-serif", fontSize:14 }}>
      Cargando JC Nails...
    </div>
  );

  return (
    <div style={{ fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", background:"#FDF5F7", minHeight:"100vh", maxWidth:520, margin:"0 auto" }}>

      {/* HEADER */}
      <div style={{ background:PINK, padding:"18px 20px 16px", color:"white" }}>
        <div style={{ fontSize:9, letterSpacing:2.5, opacity:0.7, marginBottom:2 }}>JC NAILS FOR YOU</div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <div style={{ fontSize:20, fontWeight:700 }}>Tracker de Servicios</div>
            <div style={{ fontSize:11, opacity:0.8, marginTop:2 }}>
              {new Date().toLocaleDateString("es-MX", { weekday:"long", day:"numeric", month:"long" })}
            </div>
          </div>
          {saved && (
            <div style={{ background:"rgba(255,255,255,0.2)", borderRadius:6, padding:"3px 8px", fontSize:11, marginTop:4 }}>
              ✓ Guardado
            </div>
          )}
        </div>
        <div style={{ display:"flex", gap:8, marginTop:14 }}>
          {[
            { label:"HOY", val:fmt(todayTotal), accent:true },
            { label:"SERVICIOS", val:todayEnt.length },
            { label:"PROPINAS", val:fmt(todayTips) },
          ].map(s => (
            <div key={s.label} style={{
              flex:1, background: s.accent ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.1)",
              borderRadius:8, padding:"10px 10px 8px", textAlign:"center",
              border: s.accent ? "1px solid rgba(255,255,255,0.3)" : "none",
            }}>
              <div style={{ fontSize:18, fontWeight:700, color:"white" }}>{s.val}</div>
              <div style={{ fontSize:9, color:"rgba(255,255,255,0.7)", letterSpacing:1.2, marginTop:2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* NAV */}
      <div style={{ display:"flex", background:"white", borderBottom:`1px solid ${BORDER}` }}>
        {[["add","+ Registrar"],["today","Resumen"],["history","Historial"],["settings","Manicuristas"]].map(([k,l]) => (
          <button key={k} onClick={() => setTab(k)} style={{
            flex:1, padding:"10px 2px", border:"none", background:"none", cursor:"pointer",
            fontSize:10, letterSpacing:0.3, fontWeight: tab===k ? 700 : 400,
            color: tab===k ? PINK : "#bbb",
            borderBottom: tab===k ? `2px solid ${PINK}` : "2px solid transparent",
          }}>{l}</button>
        ))}
      </div>

      <div style={{ padding:16 }}>

        {tab === "add" && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>

            <div>
              <Label>Cliente (opcional)</Label>
              <input value={client} onChange={e => setClient(e.target.value)} placeholder="Nombre del cliente..."
                style={{ width:"100%", padding:"10px 12px", border:`1px solid ${BORDER}`, borderRadius:8, fontSize:13, boxSizing:"border-box", background:"white" }} />
            </div>

            <div>
              <Label>Manicurista *</Label>
              <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                {manis.map(m => (
                  <Pill key={m.id} label={m.name} active={maniId===m.id} color={m.color} onClick={() => setManiId(m.id)} />
                ))}
              </div>
            </div>

            <div style={{ display:"flex", gap:6 }}>
              <button onClick={() => setIsManual(false)} style={{
                flex:1, padding:"8px", borderRadius:8, border:`1px solid ${!isManual ? PINK : BORDER}`,
                background:!isManual ? PINK_LIGHT : "white", color:!isManual ? PINK : "#aaa",
                fontWeight:!isManual?700:400, fontSize:12, cursor:"pointer",
              }}>Menú de servicios</button>
              <button onClick={() => setIsManual(true)} style={{
                flex:1, padding:"8px", borderRadius:8, border:`1px solid ${isManual ? PINK : BORDER}`,
                background:isManual ? PINK_LIGHT : "white", color:isManual ? PINK : "#aaa",
                fontWeight:isManual?700:400, fontSize:12, cursor:"pointer",
              }}>Servicio manual</button>
            </div>

            {!isManual ? (
              <>
                <div>
                  <Label>Categoría</Label>
                  <div style={{ display:"flex", gap:6, overflowX:"auto", paddingBottom:2 }}>
                    {CATALOG.map((c, i) => (
                      <Pill key={i} label={c.cat} active={catIdx===i} onClick={() => { setCatIdx(i); setSvcId(null); }} />
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Servicio *</Label>
                  {todaySvcs.map(s => (
                    <button key={s.id} onClick={() => setSvcId(s.id)} style={{
                      display:"flex", justifyContent:"space-between", alignItems:"center",
                      width:"100%", padding:"11px 14px", marginBottom:5, borderRadius:8, cursor:"pointer",
                      border:`1px solid ${svcId===s.id ? PINK : BORDER}`,
                      background: svcId===s.id ? PINK_LIGHT : "white", textAlign:"left",
                    }}>
                      <span style={{ fontSize:13, color: svcId===s.id ? PINK : "#444" }}>{s.name}</span>
                      <span style={{ fontSize:14, fontWeight:700, color:PINK }}>{fmt(s.price)}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div>
                  <Label>Nombre del servicio *</Label>
                  <input value={manualName} onChange={e => setManualName(e.target.value)} placeholder="Ej: Diseño especial..."
                    style={{ width:"100%", padding:"10px 12px", border:`1px solid ${BORDER}`, borderRadius:8, fontSize:13, boxSizing:"border-box", background:"white" }} />
                </div>
                <div>
                  <Label>Precio *</Label>
                  <input value={manualPrice} onChange={e => setManualPrice(e.target.value)} type="number" placeholder="0"
                    style={{ width:"100%", padding:"10px 12px", border:`1px solid ${BORDER}`, borderRadius:8, fontSize:13, boxSizing:"border-box", background:"white" }} />
                </div>
              </>
            )}

            <div>
              <Label>Método de pago</Label>
              <div style={{ display:"flex", gap:6 }}>
                {PAY_METHODS.map(m => <Pill key={m} label={m} active={pay===m} onClick={() => setPay(m)} />)}
              </div>
            </div>

            <div>
              <Label>Propina (opcional)</Label>
              <input value={tip} onChange={e => setTip(e.target.value)} type="number" placeholder="$0"
                style={{ width:"100%", padding:"10px 12px", border:`1px solid ${BORDER}`, borderRadius:8, fontSize:13, boxSizing:"border-box", background:"white" }} />
            </div>

            <button onClick={addEntry} style={{
              background:PINK, color:"white", border:"none", padding:"13px", borderRadius:10,
              fontSize:15, fontWeight:700, cursor:"pointer", marginTop:2,
            }}>✓  Registrar Servicio</button>

            {todayEnt.length > 0 && (
              <div>
                <Label>Últimos registros de hoy</Label>
                {todayEnt.slice(0, 5).map(e => {
                  const mani = getMani(e.maniId);
                  return (
                    <div key={e.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                      background:"white", borderRadius:8, padding:"9px 12px", marginBottom:5, border:`1px solid ${BORDER}` }}>
                      <div>
                        <div style={{ fontSize:13, color:"#333" }}>{e.service}</div>
                        <div style={{ fontSize:11, color:"#bbb" }}>
                          <span style={{ color:mani.color, fontWeight:600 }}>{mani.name}</span>
                          {" · "}{e.pay}{e.tip ? ` · +${fmt(e.tip)} propina` : ""}
                          {e.client ? ` · ${e.client}` : ""}
                        </div>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <span style={{ color:PINK, fontWeight:700, fontSize:14 }}>{fmt(e.price)}</span>
                        <button onClick={() => delEntry(e.id)} style={{ background:"none", border:"none", cursor:"pointer", color:"#ddd", fontSize:18, lineHeight:1, padding:0 }}>×</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === "today" && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Card style={{ background:PINK, border:"none" }}>
              <div style={{ fontSize:10, letterSpacing:2, color:"rgba(255,255,255,0.65)" }}>TOTAL DEL DÍA</div>
              <div style={{ fontSize:38, fontWeight:700, color:"white", marginTop:4 }}>{fmt(todayTotal)}</div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.75)", marginTop:4 }}>
                {todayEnt.length} servicios · {fmt(todayTips)} en propinas
              </div>
            </Card>

            <Card>
              <Label>Por método de pago</Label>
              {todayByPay.map(p => (
                <div key={p.m} style={{ display:"flex", justifyContent:"space-between", padding:"7px 0", borderBottom:`1px solid ${PINK_LIGHT}` }}>
                  <span style={{ fontSize:13, color:"#555" }}>{p.m}</span>
                  <span style={{ fontSize:14, fontWeight:700, color:PINK }}>{fmt(p.total)}</span>
                </div>
              ))}
            </Card>

            <Card>
              <Label>Por manicurista</Label>
              {manis.map(m => {
                const me = todayEnt.filter(e => e.maniId === m.id);
                const mt = me.reduce((s, e) => s + e.price, 0);
                const mTips = me.reduce((s, e) => s + e.tip, 0);
                if (!me.length) return null;
                const pct = Math.min(100, Math.round((mt / m.goal) * 100));
                return (
                  <div key={m.id} style={{ paddingBottom:10, marginBottom:10, borderBottom:`1px solid ${PINK_LIGHT}` }}>
                    <div style={{ display:"flex", justifyContent:"space-between" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                        <div style={{ width:8, height:8, borderRadius:"50%", background:m.color }} />
                        <span style={{ fontSize:13, fontWeight:700, color:"#333" }}>{m.name}</span>
                      </div>
                      <span style={{ fontSize:14, fontWeight:700, color:PINK }}>{fmt(mt)}</span>
                    </div>
                    <div style={{ fontSize:11, color:"#bbb", margin:"3px 0 6px 15px" }}>
                      {me.length} servicios · {fmt(mTips)} propinas · comisión ~{fmt(mt * m.commission / 100)}
                    </div>
                    <div style={{ height:5, background:PINK_LIGHT, borderRadius:3, marginLeft:15 }}>
                      <div style={{ height:5, background:m.color, borderRadius:3, width:`${pct}%` }} />
                    </div>
                    <div style={{ fontSize:10, color:"#ccc", marginTop:2, marginLeft:15 }}>Meta semanal {fmt(m.goal)} · {pct}% acumulado hoy</div>
                  </div>
                );
              })}
              {!todayEnt.length && <div style={{ textAlign:"center", color:"#ccc", fontSize:13, padding:8 }}>Sin servicios hoy</div>}
            </Card>

            <Card>
              <Label>Detalle completo ({todayEnt.length} servicios)</Label>
              {!todayEnt.length && <div style={{ textAlign:"center", color:"#ccc", fontSize:13 }}>Sin registros</div>}
              {todayEnt.map(e => {
                const mani = getMani(e.maniId);
                return (
                  <div key={e.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:`1px solid ${PINK_LIGHT}` }}>
                    <div>
                      <div style={{ fontSize:13, color:"#333" }}>{e.service}</div>
                      <div style={{ fontSize:11, color:"#bbb" }}>
                        <span style={{ color:mani.color }}>{mani.name}</span> · {e.pay}
                        {e.client ? ` · ${e.client}` : ""}
                      </div>
                    </div>
                    <span style={{ color:PINK, fontWeight:700, fontSize:13 }}>{fmt(e.price)}</span>
                  </div>
                );
              })}
            </Card>
          </div>
        )}

        {tab === "history" && (
          <div>
            {!sortedDates.length && (
              <div style={{ textAlign:"center", color:"#ccc", padding:40, fontSize:14 }}>Sin historial aún. Empieza registrando servicios.</div>
            )}
            {sortedDates.map(d => {
              const de = dateGroups[d];
              const dt = de.reduce((s, e) => s + e.price, 0);
              const tips = de.reduce((s, e) => s + e.tip, 0);
              return (
                <div key={d} style={{ marginBottom:12 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                    background:PINK_LIGHT, borderRadius:"8px 8px 0 0", padding:"9px 14px" }}>
                    <div>
                      <div style={{ fontSize:13, fontWeight:700, color:PINK }}>{fmtDate(d)}</div>
                      <div style={{ fontSize:10, color:PINK_MID }}>{de.length} servicios · {fmt(tips)} propinas</div>
                    </div>
                    <div style={{ fontSize:18, fontWeight:700, color:PINK }}>{fmt(dt)}</div>
                  </div>
                  <div style={{ background:"white", border:`1px solid ${BORDER}`, borderRadius:"0 0 8px 8px" }}>
                    {de.map(e => {
                      const mani = getMani(e.maniId);
                      return (
                        <div key={e.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                          padding:"9px 14px", borderBottom:`1px solid ${PINK_LIGHT}` }}>
                          <div>
                            <div style={{ fontSize:13, color:"#333" }}>{e.service}</div>
                            <div style={{ fontSize:11, color:"#bbb" }}>
                              <span style={{ color:mani.color }}>{mani.name}</span> · {e.pay}
                            </div>
                          </div>
                          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                            <span style={{ color:PINK, fontWeight:700, fontSize:13 }}>{fmt(e.price)}</span>
                            <button onClick={() => delEntry(e.id)} style={{ background:"none", border:"none", cursor:"pointer", color:"#ddd", fontSize:18, lineHeight:1, padding:0 }}>×</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "settings" && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Label>Gestión de Manicuristas</Label>

            {manis.map((m, i) => (
              <Card key={m.id}>
                {editManiIdx === i ? (
                  <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                    <div>
                      <Label>Nombre</Label>
                      <input value={m.name} onChange={e => { const n=[...manis]; n[i]={...m,name:e.target.value}; setManis(n); }}
                        style={{ width:"100%", padding:"8px 10px", border:`1px solid ${BORDER}`, borderRadius:6, fontSize:13, boxSizing:"border-box" }} />
                    </div>
                    <div style={{ display:"flex", gap:8 }}>
                      <div style={{ flex:1 }}>
                        <Label>Meta semanal $</Label>
                        <input value={m.goal} type="number" onChange={e => { const n=[...manis]; n[i]={...m,goal:parseFloat(e.target.value)||0}; setManis(n); }}
                          style={{ width:"100%", padding:"8px 10px", border:`1px solid ${BORDER}`, borderRadius:6, fontSize:13, boxSizing:"border-box" }} />
                      </div>
                      <div style={{ flex:1 }}>
                        <Label>Comisión %</Label>
                        <input value={m.commission} type="number" onChange={e => { const n=[...manis]; n[i]={...m,commission:parseFloat(e.target.value)||0}; setManis(n); }}
                          style={{ width:"100%", padding:"8px 10px", border:`1px solid ${BORDER}`, borderRadius:6, fontSize:13, boxSizing:"border-box" }} />
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:6 }}>
                      <button onClick={() => { persist(undefined, manis); setEditManiIdx(null); }}
                        style={{ flex:1, padding:"8px", background:PINK, color:"white", border:"none", borderRadius:8, cursor:"pointer", fontSize:13, fontWeight:700 }}>
                        Guardar
                      </button>
                      <button onClick={() => setEditManiIdx(null)}
                        style={{ flex:1, padding:"8px", background:PINK_LIGHT, color:PINK, border:"none", borderRadius:8, cursor:"pointer", fontSize:13 }}>
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div style={{ width:10, height:10, borderRadius:"50%", background:m.color, flexShrink:0 }} />
                      <div>
                        <div style={{ fontSize:14, fontWeight:700, color:"#333" }}>{m.name}</div>
                        <div style={{ fontSize:11, color:"#bbb" }}>Meta {fmt(m.goal)}/semana · {m.commission}% comisión</div>
                      </div>
                    </div>
                    <button onClick={() => setEditManiIdx(i)}
                      style={{ background:PINK_LIGHT, color:PINK, border:"none", borderRadius:6, padding:"6px 14px", fontSize:12, cursor:"pointer", fontWeight:700 }}>
                      Editar
                    </button>
                  </div>
                )}
              </Card>
            ))}

            <Card style={{ border:`1px dashed ${BORDER}` }}>
              <Label>Agregar nueva manicurista</Label>
              <div style={{ display:"flex", gap:8 }}>
                <input value={newManiName} onChange={e => setNewManiName(e.target.value)} placeholder="Nombre completo..."
                  style={{ flex:1, padding:"8px 10px", border:`1px solid ${BORDER}`, borderRadius:6, fontSize:13 }} />
                <button onClick={() => {
                  if (!newManiName.trim()) return;
                  const colors = [PINK, PINK_MID, "#9B3F72", "#7A2A50", "#D4607A", "#B5335A"];
                  const next = [...manis, { id:`m${Date.now()}`, name:newManiName.trim(), commission:10, goal:3500, color:colors[manis.length % colors.length] }];
                  setManis(next); persist(undefined, next); setNewManiName("");
                }} style={{ padding:"8px 14px", background:PINK, color:"white", border:"none", borderRadius:6, fontSize:13, cursor:"pointer", fontWeight:700 }}>
                  + Agregar
                </button>
              </div>
            </Card>

            <div style={{ background:PINK_LIGHT, borderRadius:8, padding:"12px 14px" }}>
              <div style={{ fontSize:12, fontWeight:700, color:PINK, marginBottom:5 }}>Nota importante</div>
              <div style={{ fontSize:12, color:"#C8405A", lineHeight:1.6 }}>
                Los datos se guardan en esta sesión de Claude. Para acceder desde cualquier celular o computadora de forma permanente, este archivo debe desplegarse en Vercel siguiendo la guía que ya tienes. Avísame cuando estés listo para ese paso.
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
