var CODE_PATRON = "2026";
var CODE_MEMBRE = "1111";
var ROLE = "";
var data = [];
try{ data = JSON.parse(localStorage.getItem('tontine_carnet_v2')||'[]'); }catch(e){ data = []; }
var clientsOuverts = {};
function couleurFondNomParIndex(i){ var c = ['#dbeafe','#fce7f3','#dcfce7','#fef9c3','#ede9fe','#ffedd5','#cffafe','#fee2e2','#e0e7ff','#fef3c7','#fbcfe8','#bbf7d0']; return c[i % c.length]; }
function couleurNomParIndex(i){ var c = ['#1e40af','#be185d','#166534','#854d0e','#6d28d9','#9a3412','#155e75','#991b1b','#3730a3','#92400e','#9d174d','#15803d']; return c[i % c.length]; }
function appliquerRole(){ var l = document.getElementById('loginBox'); if(l) l.style.display = ROLE ? 'none' : 'flex'; var b = document.getElementById('roleBadge'); if(b) b.innerText = ROLE==='patron' ? '👑 CONNECTÉ : PATRON' : ROLE==='membre' ? '👷 CONNECTÉ : MEMBRE' : '🔒 NON CONNECTÉ'; }
function verifierCode(){ var el = document.getElementById('codeAcces'); var msg = document.getElementById('msgCode'); var c = el.value.replace(/[^0-9]/g,'').trim(); if(!c){ msg.innerText = '⚠️ Tape ton code d’abord'; return; } if(c.length!==4){ msg.innerText = '⚠️ Le code fait 4 chiffres.'; return; } if(c === CODE_PATRON){ ROLE='patron'; appliquerRole(); el.value=''; msg.innerText=''; alert('Bienvenue Patron 👑'); return; } if(c === CODE_MEMBRE){ ROLE='membre'; appliquerRole(); el.value=''; msg.innerText=''; alert('Bienvenue Membre 👷'); return; } msg.innerText = '❌ Code incorrect. Réessaie.'; el.value=''; }
function toggleOeil(){ var el=document.getElementById('codeAcces'); var b=document.getElementById('btnOeil'); if(el.type==='password'){ el.type='text'; b.innerText='🙈 Cacher'; }else{ el.type='password'; b.innerText='👁️ Voir'; } }
function effacerCode(){ var el=document.getElementById('codeAcces'); el.value=''; document.getElementById('msgCode').innerText=''; el.focus(); }
function deconnexion(){ ROLE=''; document.getElementById('codeAcces').value=''; document.getElementById('msgCode').innerText=''; appliquerRole(); }
document.getElementById('btnOuvrir').addEventListener('click', verifierCode);
document.getElementById('btnOeil').addEventListener('click', toggleOeil);
document.getElementById('btnEffacerCode').addEventListener('click', effacerCode);
document.getElementById('btnVerrouiller').addEventListener('click', deconnexion);
document.getElementById('codeAcces').addEventListener('input', function(){ var v = this.value.replace(/[^0-9]/g,''); if(this.value!==v) this.value=v; document.getElementById('msgCode').innerText=''; if(v.length===4){ setTimeout(verifierCode, 300); } });
document.getElementById('codeAcces').addEventListener('keydown', function(e){ if(e.key==='Enter'){ e.preventDefault(); verifierCode(); } });
function dateJour(){ return new Date().toISOString().slice(0,10); }
function heureMaintenant(){ var n=new Date(); return String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0'); }
function formatNumero(n){ return String(n).padStart(4,'0'); }
function save(){ try{ localStorage.setItem('tontine_carnet_v2', JSON.stringify(data)); }catch(e){} }
var editIndex = -1;
document.getElementById('date').value = dateJour();
function toggleSign(){ var s = document.getElementById('signSection'); if(s.style.display==='none' || s.style.display===''){ s.style.display='block'; } else { s.style.display='none'; } }
var canvas = document.getElementById('signCanvas');
var ctx = canvas.getContext('2d');
var drawing=false; var hasSign=false;
function getPos(e){ var r=canvas.getBoundingClientRect(); var t=e.touches?e.touches[0]:e; return {x:(t.clientX-r.left)*(canvas.width/r.width), y:(t.clientY-r.top)*(canvas.height/r.height)}; }
function startSign(e){ e.preventDefault(); drawing=true; hasSign=true; var p=getPos(e); ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineWidth=2.5; ctx.strokeStyle='#000'; ctx.lineCap='round'; }
function moveSign(e){ if(!drawing) return; e.preventDefault(); var p=getPos(e); ctx.lineTo(p.x,p.y); ctx.stroke(); }
function endSign(){ drawing=false; }
canvas.addEventListener('touchstart',startSign,{passive:false});
canvas.addEventListener('touchmove',moveSign,{passive:false});
canvas.addEventListener('touchend',endSign);
canvas.addEventListener('mousedown',startSign);
canvas.addEventListener('mousemove',moveSign);
canvas.addEventListener('mouseup',endSign);
function effacerSign(){ ctx.clearRect(0,0,canvas.width,canvas.height); hasSign=false; }
function chargerSign(u){ ctx.clearRect(0,0,canvas.width,canvas.height); if(!u){hasSign=false;return;} var img=new Image(); img.onload=function(){ctx.drawImage(img,0,0,canvas.width,canvas.height); hasSign=true;}; img.src=u; }
function resetForm(){ document.getElementById('nom').value=''; document.getElementById('num').value=''; document.getElementById('montant').value=''; document.getElementById('date').value=dateJour(); effacerSign(); document.getElementById('signSection').style.display='none'; }
function sauver(){ var n = document.getElementById('nom').value.trim(); var nu = document.getElementById('num').value.trim(); var m = parseInt(document.getElementById('montant').value||0); var d = document.getElementById('date').value || dateJour(); if(!n || !m){ alert('⚠️ Mets le Nom et le Montant.'); return; } var sign = hasSign ? canvas.toDataURL() : (editIndex>=0 ? data[editIndex].sign : ''); if(editIndex>=0){ data[editIndex].n=n; data[editIndex].nu=nu; data[editIndex].montant=m; data[editIndex].d=d; data[editIndex].sign=sign; save(); alert('✅ Modifié : '+n); annulerEdit(); }else{ var maxNum=0; data.forEach(function(c){ var nn=parseInt(c.numero||0); if(nn>maxNum) maxNum=nn; }); var numero = formatNumero(maxNum+1); data.unshift({n:n, nu:nu, montant:m, d:d, heure:heureMaintenant(), numero:numero, sign:sign, avance:0, rembourse:0, histAvance:[], carnets:[{mois:1, jours:Array(31).fill(null), dateDebut:d}]}); save(); resetForm(); alert('✅ Client enregistré : '+n+' - N° '+numero); } afficher(); }
document.getElementById('btnSave').addEventListener('click', sauver);
document.getElementById('btnSign').addEventListener('click', toggleSign);
document.getElementById('btnEffacerSign').addEventListener('click', effacerSign);
document.getElementById('btnCancel').addEventListener('click', annulerEdit);
document.getElementById('rech').addEventListener('input', afficher);
function toggleClient(i){ clientsOuverts[i] = !clientsOuverts[i]; var el = document.getElementById('clientCard-'+i); if(el){ if(clientsOuverts[i]) el.classList.add('ouvert'); else el.classList.remove('ouvert'); } }
function modifier(i){ clientsOuverts[i]=true; editIndex=i; var c=data[i]; document.getElementById('nom').value=c.n; document.getElementById('num').value=c.nu; document.getElementById('montant').value=c.montant; document.getElementById('date').value=c.d; chargerSign(c.sign||''); if(c.sign) document.getElementById('signSection').style.display='block'; document.getElementById('btnCancel').style.display='block'; window.scrollTo({top:0,behavior:'smooth'}); afficher(); }
function annulerEdit(){ editIndex=-1; resetForm(); document.getElementById('btnCancel').style.display='none'; }
function nouveauCarnet(i){ clientsOuverts[i]=true; var c=data[i]; var dernier=c.carnets[c.carnets.length-1]; var paye=dernier.jours.filter(function(x){return x!==null;}).length; if(paye<31){ if(!confirm('Carnet pas terminé ('+paye+'/31). Créer quand même ?')) return; } c.carnets.push({mois:c.carnets.length+1, jours:Array(31).fill(null), dateDebut:dateJour()}); save(); afficher(); alert('Nouveau carnet créé ✅'); }
function cocher(i,ci,ji){ clientsOuverts[i]=true; var c=data[i]; var car=c.carnets[ci]; if(car.jours[ji]!==null){ if(confirm('Décocher cette case ?')){ car.jours[ji]=null; } } else{ if(ji===0){ car.jours[ji]={couleur:'#dc2626',nom:'COMMISSION',date:dateJour(),heure:heureMaintenant()}; alert('✅ Commission : '+c.montant+' FCFA'); } else{ var couleurs=['#16a34a','#2563eb','#ec4899','#9333ea','#f97316','#eab308','#78350f']; var col=couleurs[(new Date().getDate())%couleurs.length]; car.jours[ji]={couleur:col,nom:'Jour',date:dateJour(),heure:heureMaintenant()}; } } save(); afficher(); }
function totalPourClient(c){ var t=0; c.carnets.forEach(function(car){ t+=car.jours.slice(1).filter(function(x){return x!==null;}).length*c.montant; }); return t; }
function resteAvance(c){ return (c.avance||0)-(c.rembourse||0); }
function donnerAvance(i){ clientsOuverts[i]=true; var c=data[i]; var m=parseInt(prompt('💰 AVANCE pour '+c.n+'\nCotisé : '+totalPourClient(c)+' FCFA\nMontant ?')||0); if(!m||m<=0) return; c.avance=(c.avance||0)+m; if(!c.histAvance) c.histAvance=[]; c.histAvance.push({type:'Avance',montant:m,date:dateJour()}); save(); afficher(); alert('Avance accordée ✅'); }
function rembourserAvance(i){ clientsOuverts[i]=true; var c=data[i]; var reste=resteAvance(c); if(reste<=0){ alert('Aucune avance.'); return; } var m=parseInt(prompt('↩️ REMBOURSEMENT '+c.n+'\nReste : '+reste+' FCFA\nMontant ?')||0); if(!m||m<=0) return; if(m>reste) m=reste; c.rembourse=(c.rembourse||0)+m; if(!c.histAvance) c.histAvance=[]; c.histAvance.push({type:'Remboursement',montant:m,date:dateJour()}); save(); afficher(); alert('Remboursement reçu ✅'); }
function supp(i){ if(confirm('Supprimer '+data[i].n+' ?')){ delete clientsOuverts[i]; data.splice(i,1); save(); afficher(); alert('Supprimé ✅'); } }
function afficher(){ var r = (document.getElementById('rech').value||'').toLowerCase(); var html=''; var totalCarnets=0, totalComm=0; data.forEach(function(c){ totalCarnets+=c.carnets.length; c.carnets.forEach(function(car){ if(car.jours[0]!==null) totalComm+=c.montant; }); }); document.getElementById('sTotal').innerText=data.length; document.getElementById('sCarnets').innerText=totalCarnets; document.getElementById('sComm').innerText=totalComm; var liste = data.map(function(c,i){return {c:c,i:i};}).filter(function(o){ return (o.c.n+' '+o.c.nu).toLowerCase().includes(r); }).sort(function(a,b){ return a.c.n.toLowerCase().localeCompare(b.c.n.toLowerCase()); }); liste.forEach(function(obj, ordre){ var c=obj.c; var i=obj.i; var carnetsHtml=''; c.carnets.forEach(function(car,ci){ var paye=car.jours.filter(function(x){return x!==null;}).length; var payeClient=car.jours.slice(1).filter(function(x){return x!==null;}).length; var cases=''; for(var j=0;j<31;j++){ var v=car.jours[j]; var style=''; var cls='case'; if(j===0) cls+=' commission'; if(v) style='background:'+v.couleur+';color:#fff;border-color:'+v.couleur; cases+='<div class="'+cls+'" style="'+style+'" onclick="cocher('+i+','+ci+','+j+')">'+(j+1)+'</div>'; } carnetsHtml+='<div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-top:10px;background:#fff"><b>Carnet N°'+car.mois+' - '+paye+'/31</b><br>🔴 Commission : '+(car.jours[0]!==null?c.montant+' FCFA ✅':'Pas encore')+'<br>🟢 Pour client : '+payeClient+'/30 - '+(payeClient*c.montant)+' FCFA<div class="grid">'+cases+'</div></div>'; }); var ou = clientsOuverts[i] ? ' ouvert' : ''; var fond = couleurFondNomParIndex(ordre); var coulNom = couleurNomParIndex(ordre); html+='<div class="card'+ou+'" id="clientCard-'+i+'"><div class="clientBtn" onclick="toggleClient('+i+')" style="background:'+fond+'"><b style="color:'+coulNom+'">'+c.n+'</b><span class="num">N° '+(c.numero||'0001')+'</span><span class="fleche" style="color:'+coulNom+'">▶</span></div><div class="clientBody"><div style="color:#64748b">| Inscrit : '+c.d+'<br>💰 '+c.montant+' FCFA / jour</div>'+carnetsHtml+'<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button onclick="donnerAvance('+i+')" style="background:#f97316;color:#fff;flex:1">💰 AVANCE</button><button onclick="rembourserAvance('+i+')" style="background:#0891b2;color:#fff;flex:1">↩️ REMBOURSEMENT</button></div><div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button onclick="nouveauCarnet('+i+')" style="background:#0f172a;color:#fff;flex:1">➕ NOUVEAU CARNET</button><button onclick="modifier('+i+')" style="background:#f59e0b;flex:1">✏️ Modifier</button><button onclick="supp('+i+')" style="background:#fee2e2;color:#b91c1c;flex:1">🗑️ Supprimer</button></div></div></div>'; }); document.getElementById('liste').innerHTML = html || '<p style="text-align:center">Aucun client</p>'; }
appliquerRole();
afficher();
if('serviceWorker' in navigator){ window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); }); }
