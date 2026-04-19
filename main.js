// ===================== CLOCK =====================
function updateClock(){
  const n=new Date();
  document.getElementById('clock').textContent=
    n.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
}
setInterval(updateClock,1000);
updateClock();
 
// ===================== TABS =====================
function showTab(id, btn){
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('panel-'+id).classList.add('active');
  btn.classList.add('active');
  if(id==='historico'&&!window._histBuilt){ buildHistCharts(); window._histBuilt=true; }
  if(id==='fraude'&&!window._fraudBuilt){ buildFraudChart(); window._fraudBuilt=true; }
}
 
// ===================== COLORS =====================
function riskColor(r){
  if(r>=70) return '#ff4757';
  if(r>=40) return '#ffa502';
  return '#2ed573';
}
 
function statusCls(s){ return s==='alert'?'alert':s==='warn'?'warn':''; }
function statusPillCls(s){ return s==='alert'?'alert':s==='warn'?'warn':'ok'; }
function statusLabel(s){ return s==='alert'?'Alerta':s==='warn'?'Atenção':'Normal'; }
 
// ===================== METER DATA =====================
const METERS=[
  {id:'MC-012',loc:'Bloco A — Ap. 101',base:320,risk:12,status:'ok'},
  {id:'MC-019',loc:'Bloco A — Ap. 204',base:280,risk:25,status:'ok'},
  {id:'MC-047',loc:'Bloco B — Loja 02',base:1420,risk:94,status:'alert'},
  {id:'MC-061',loc:'Bloco C — Ap. 305',base:310,risk:18,status:'ok'},
  {id:'MC-093',loc:'Bloco D — Ap. 401',base:0,risk:88,status:'alert'},
  {id:'MC-101',loc:'Bloco E — Ap. 102',base:405,risk:42,status:'warn'},
  {id:'MC-112',loc:'Bloco F — Comercial',base:890,risk:78,status:'warn'},
  {id:'MC-128',loc:'Bloco G — Ap. 203',base:295,risk:8,status:'ok'},
];
 
function buildMeters(){
  const grid=document.getElementById('meters-grid');
  const tbody=document.getElementById('table-body');
  if(!grid||!tbody) return;
  grid.innerHTML=''; tbody.innerHTML='';
 
  let totalAlerts = 0;
  let totalFrauds = 0;

  METERS.forEach(m=>{
    const r=m.base+Math.floor(Math.random()*40-20);
    const d=Math.floor(Math.random()*60-10);
    const pct=Math.min(100,m.risk);
    const dc=d>0?'up':d<0?'down':'neutral';
    const dsign=d>0?'+':'';
    const rc=riskColor(m.risk);
 
    if(m.status === 'warn' || m.status === 'alert') totalAlerts++;
    if(m.status === 'alert') totalFrauds++;

    grid.innerHTML+=`
    <div class="meter-card ${statusCls(m.status)}">
      <div class="meter-header">
        <div>
          <div class="meter-id">${m.id}</div>
          <div class="meter-loc">${m.loc}</div>
        </div>
        <span class="status-pill ${statusPillCls(m.status)}">${statusLabel(m.status)}</span>
      </div>
      <div class="meter-reading">${r.toLocaleString('pt-BR')}</div>
      <div class="meter-unit">kWh acumulado</div>
      <div class="meter-delta ${dc}">${dsign}${d} kWh hoje</div>
      <div class="risk-row">
        <div class="risk-label">Risco</div>
        <div class="risk-track"><div class="risk-fill" style="width:${pct}%;background:${rc};"></div></div>
        <div class="risk-score" style="color:${rc}">${m.risk}</div>
      </div>
    </div>`;
 
    const bw=Math.round(m.risk*0.5);
    tbody.innerHTML+=`<tr>
      <td class="td-mono" style="color:var(--teal)">${m.id}</td>
      <td>${m.loc}</td>
      <td class="td-mono">${r.toLocaleString('pt-BR')}</td>
      <td class="td-mono" style="color:${d>0?'var(--red)':'var(--green)'}">${dsign}${d}</td>
      <td>
        <div class="inline-risk">
          <span class="td-mono" style="color:${rc};min-width:24px">${m.risk}</span>
          <div class="inline-track"><div class="inline-fill" style="width:${bw}px;background:${rc};"></div></div>
        </div>
      </td>
      <td><span class="status-pill ${statusPillCls(m.status)}">${statusLabel(m.status)}</span></td>
      <td><button class="btn sm" onclick="alert('Relatório completo: ${m.id}\\nLocal: ${m.loc}\\nScore de risco: ${m.risk}/100\\nStatus: ${statusLabel(m.status)}\\nConsumo: ${r} kWh')">Ver ↗</button></td>
    </tr>`;
  });

  const alertsEl = document.getElementById('m-alerts');
  const fraudsEl = document.getElementById('m-fraud');
  if(alertsEl) alertsEl.textContent = totalAlerts;
  if(fraudsEl) fraudsEl.textContent = totalFrauds;

  if(simRunning){
    const totalEl = document.getElementById('m-total');
    if(totalEl){
      let currentTotal = parseFloat(totalEl.innerText.replace(',', '.'));
      currentTotal += (Math.random() * 0.05); // simulation increment
      totalEl.innerText = currentTotal.toFixed(1).replace('.', ',');
    }
  }
}
buildMeters();
 
// ===================== SIMULATION =====================
let simRunning=false, simInterval=null;
 
function toggleSim(){
  simRunning=!simRunning;
  const btn=document.getElementById('btn-sim');
  const fill=document.getElementById('prog-fill');
  const status=document.getElementById('sim-status');
  if(simRunning){
    btn.textContent='⏹ Parar';
    btn.classList.add('red');
    fill.classList.add('running');
    status.textContent='● Ao vivo';
    simInterval=setInterval(buildMeters,2000);
  } else {
    btn.textContent='▶ Iniciar';
    btn.classList.remove('red');
    fill.classList.remove('running');
    status.textContent='Parado';
    clearInterval(simInterval);
  }
}
 
// ===================== CHART: HORA =====================
const horaLabels=Array.from({length:24},(_,i)=>`${i}h`);
const horaData=[1.2,0.9,0.8,0.7,0.9,1.4,2.1,3.2,3.8,4.1,4.3,4.0,3.7,3.5,3.6,3.9,4.2,4.8,4.5,3.9,3.2,2.6,1.9,1.5];
 
new Chart(document.getElementById('chartHora'),{
  type:'bar',
  data:{
    labels:horaLabels,
    datasets:[{
      label:'MWh',
      data:horaData,
      backgroundColor:horaData.map(v=>v>=4?'rgba(255,71,87,0.75)':v>=3?'rgba(255,165,2,0.65)':'rgba(0,220,180,0.55)'),
      borderWidth:0,
      borderRadius:3
    }]
  },
  options:{
    responsive:true,maintainAspectRatio:false,
    plugins:{legend:{display:false},tooltip:{
      backgroundColor:'#0d1218',
      borderColor:'rgba(0,220,180,0.3)',
      borderWidth:1,
      titleColor:'#00dcb4',
      bodyColor:'#7a9ab8',
      titleFont:{family:"'Space Mono',monospace",size:11},
      bodyFont:{family:"'DM Sans',sans-serif",size:12}
    }},
    scales:{
      x:{ticks:{color:'#3d5a72',font:{size:10,family:"'Space Mono',monospace"}},grid:{display:false}},
      y:{ticks:{color:'#3d5a72',font:{size:10}},grid:{color:'rgba(0,220,180,0.06)'}}
    }
  }
});
 
// ===================== CHART: STATUS DONUT =====================
new Chart(document.getElementById('chartStatus'),{
  type:'doughnut',
  data:{
    labels:['Normal','Atenção','Alerta'],
    datasets:[{data:[112,10,6],backgroundColor:['rgba(46,213,115,0.7)','rgba(255,165,2,0.7)','rgba(255,71,87,0.7)'],borderWidth:0,hoverOffset:4}]
  },
  options:{
    responsive:true,maintainAspectRatio:false,
    plugins:{legend:{display:false},tooltip:{
      backgroundColor:'#0d1218',borderColor:'rgba(0,220,180,0.3)',borderWidth:1,
      titleColor:'#00dcb4',bodyColor:'#7a9ab8',
      titleFont:{family:"'Space Mono',monospace",size:11}
    }},
    cutout:'68%'
  }
});
 
// ===================== CHART: FRAUDE =====================
function buildFraudChart(){
  const bins=Array.from({length:20},(_,i)=>{
    const x=i*5;
    return x<30?Math.round(8+Math.random()*14):x<60?Math.round(3+Math.random()*7):Math.round(Math.random()*5);
  });
  new Chart(document.getElementById('chartFraude'),{
    type:'bar',
    data:{
      labels:Array.from({length:20},(_,i)=>i%4===0?`${i*5}`:''),
      datasets:[{
        label:'Relógios',
        data:bins,
        backgroundColor:Array.from({length:20},(_,i)=>i>=14?'rgba(255,71,87,0.7)':i>=8?'rgba(255,165,2,0.6)':'rgba(46,213,115,0.6)'),
        borderWidth:0,borderRadius:3
      }]
    },
    options:{
      responsive:true,maintainAspectRatio:false,
      plugins:{legend:{display:false},tooltip:{
        backgroundColor:'#0d1218',borderColor:'rgba(0,220,180,0.3)',borderWidth:1,
        titleColor:'#00dcb4',bodyColor:'#7a9ab8',
        titleFont:{family:"'Space Mono',monospace",size:11},
        callbacks:{title:items=>`Score ${items[0].label}–${parseInt(items[0].label)+5}`}
      }},
      scales:{
        x:{title:{display:true,text:'Score de risco (0–100)',color:'#3d5a72',font:{size:10,family:"'Space Mono',monospace"}},ticks:{color:'#3d5a72',font:{size:10}},grid:{display:false}},
        y:{ticks:{color:'#3d5a72',font:{size:10}},grid:{color:'rgba(0,220,180,0.06)'}}
      }
    }
  });
}
 
// ===================== CHARTS: HISTÓRICO =====================
function buildHistCharts(){
  const meses=['Mai','Jun','Jul','Ago','Set','Out','Nov','Dez','Jan','Fev','Mar','Abr'];
  const consumo=[420,398,445,510,530,488,465,420,390,410,438,460];
  const fraudes=[2,1,3,2,1,4,3,2,1,2,3,3];
 
  new Chart(document.getElementById('chartMensal'),{
    type:'bar',
    data:{
      labels:meses,
      datasets:[{
        label:'MWh',data:consumo,
        backgroundColor:'rgba(0,184,144,0.55)',
        borderColor:'rgba(0,220,180,0.8)',
        borderWidth:1,borderRadius:4
      }]
    },
    options:{
      responsive:true,maintainAspectRatio:false,
      plugins:{legend:{display:false},tooltip:{backgroundColor:'#0d1218',borderColor:'rgba(0,220,180,0.3)',borderWidth:1,titleColor:'#00dcb4',bodyColor:'#7a9ab8',titleFont:{family:"'Space Mono',monospace",size:11}}},
      scales:{
        x:{ticks:{color:'#3d5a72',font:{size:11,family:"'Space Mono',monospace"}},grid:{display:false}},
        y:{ticks:{color:'#3d5a72',font:{size:10}},grid:{color:'rgba(0,220,180,0.06)'}}
      }
    }
  });
 
  new Chart(document.getElementById('chartFraudeMes'),{
    type:'line',
    data:{
      labels:meses,
      datasets:[{
        label:'Alertas',data:fraudes,
        borderColor:'#ff4757',backgroundColor:'rgba(255,71,87,0.1)',
        borderWidth:2,pointRadius:5,pointBackgroundColor:'#ff4757',
        pointBorderColor:'#080c10',pointBorderWidth:2,
        fill:true,tension:.35
      }]
    },
    options:{
      responsive:true,maintainAspectRatio:false,
      plugins:{legend:{display:false},tooltip:{backgroundColor:'#0d1218',borderColor:'rgba(255,71,87,0.3)',borderWidth:1,titleColor:'#ff4757',bodyColor:'#7a9ab8',titleFont:{family:"'Space Mono',monospace",size:11}}},
      scales:{
        x:{ticks:{color:'#3d5a72',font:{size:11,family:"'Space Mono',monospace"}},grid:{display:false}},
        y:{ticks:{color:'#3d5a72',font:{size:10},stepSize:1},grid:{color:'rgba(255,71,87,0.07)'}}
      }
    }
  });
 
  const padrao=[0.8,0.6,0.5,0.5,0.6,0.9,1.8,2.8,3.2,3.5,3.4,3.2,3.0,2.9,3.0,3.2,3.5,3.8,3.6,3.1,2.5,2.0,1.5,1.0];
  new Chart(document.getElementById('chartPadrao'),{
    type:'line',
    data:{
      labels:horaLabels,
      datasets:[{
        label:'kWh médio',data:padrao,
        borderColor:'#00dcb4',backgroundColor:'rgba(0,220,180,0.08)',
        borderWidth:2,pointRadius:0,fill:true,tension:.4
      }]
    },
    options:{
      responsive:true,maintainAspectRatio:false,
      plugins:{legend:{display:false},tooltip:{backgroundColor:'#0d1218',borderColor:'rgba(0,220,180,0.3)',borderWidth:1,titleColor:'#00dcb4',bodyColor:'#7a9ab8',titleFont:{family:"'Space Mono',monospace",size:11}}},
      scales:{
        x:{ticks:{color:'#3d5a72',font:{size:10,family:"'Space Mono',monospace"}},grid:{display:false}},
        y:{ticks:{color:'#3d5a72',font:{size:10}},grid:{color:'rgba(0,220,180,0.06)'}}
      }
    }
  });
}
