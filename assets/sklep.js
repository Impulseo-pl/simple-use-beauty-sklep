/* Silnik sklepu Impulseo: koszyk (localStorage), karty, wyszukiwarka, filtry, dobieranie, zamowienie. Dane: window.SKLEP */
(function(){
var S=window.SKLEP||{produkty:[]}, B=document.body.dataset.base||'', KEY='koszyk_'+(S.slug||'demo');
var P={}; S.produkty.forEach(function(p){P[p.id]=p;});
function $(s,r){return (r||document).querySelector(s)} function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function zl(n){return n.toFixed(2).replace('.',',')+' zł'}
function ile(et){var m=/([\d.]+)\s*(g|ml)/.exec(et);return m?{n:+m[1],j:m[2]}:null}
function jedn(v){var q=ile(v.et);return q?zl(v.cena/q.n*100)+' / 100 '+q.j:''}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* --- koszyk --- */
function wez(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}}
function zapisz(k){localStorage.setItem(KEY,JSON.stringify(k));odswiez();}
function dodaj(id,vi,n){var k=wez(),x=k.filter(function(a){return a.id===id&&a.v===vi})[0];if(x)x.n+=n||1;else k.push({id:id,v:vi,n:n||1});zapisz(k);toast('Dodano do koszyka');}
function suma(k){return k.reduce(function(s,a){var p=P[a.id];return p?s+p.warianty[a.v].cena*a.n:s},0)}
function pozHTML(a,i,edyt){var p=P[a.id];if(!p)return'';var v=p.warianty[a.v];
  return '<div class="poz"><img src="'+B+v.img+'" alt=""><div><b>'+esc(p.nazwa)+'</b><small>'+esc(S.formy[p.forma].nazwa.replace(/ 100 ml$/,''))+' · '+v.et+'</small>'+
  (edyt?'<div class="mini"><button data-m="'+i+'" aria-label="Mniej">−</button><span>'+a.n+'</span><button data-p="'+i+'" aria-label="Więcej">+</button> <button class="usun" data-u="'+i+'">usuń</button></div>':'<small> · '+a.n+' szt.</small>')+
  '</div><b>'+zl(v.cena*a.n)+'</b></div>';}
function odswiez(){var k=wez(),n=k.reduce(function(s,a){return s+a.n},0);
  $$('.koszyk-btn b').forEach(function(b){b.textContent=n});
  var poz=$('#poz');if(poz){poz.innerHTML=k.length?k.map(function(a,i){return pozHTML(a,i,1)}).join(''):'<p style="padding:30px 0;color:var(--muted)">Koszyk jest pusty.</p>';}
  $$('.suma-k').forEach(function(e){e.textContent=zl(suma(k))});
  var dz=$('#do-zam');if(dz)dz.style.display=k.length?'':'none';
  if(window.__zam)window.__zam();}
document.addEventListener('click',function(e){var t=e.target.closest('[data-m],[data-p],[data-u]');if(!t)return;var k=wez();
  if(t.dataset.m!=null){var a=k[+t.dataset.m];a.n--;if(a.n<1)k.splice(+t.dataset.m,1);}
  else if(t.dataset.p!=null){k[+t.dataset.p].n++;}else k.splice(+t.dataset.u,1);zapisz(k);});
function otworz(on){$('.szuflada').classList.toggle('on',on);$('.cien').classList.toggle('on',on);}
$$('.koszyk-btn').forEach(function(b){b.onclick=function(){otworz(true)}});
var c=$('.cien');if(c)c.onclick=function(){otworz(false)};var z=$('.zamknij');if(z)z.onclick=function(){otworz(false)};
document.addEventListener('keydown',function(e){if(e.key==='Escape')otworz(false)});
var tt;function toast(m){var t=$('.toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},1800);}
var bu=$('.burger');if(bu)bu.onclick=function(){$('.nav').classList.toggle('on')};

/* --- karta produktu --- */
function karta(p){var v0=p.warianty.length-1,v=p.warianty[v0],L=S.linie[p.linia],F=S.formy[p.forma];
  var w=p.warianty.length>1?'<div class="warianty">'+p.warianty.map(function(x,i){return '<button data-v="'+i+'" class="'+(i===v0?'on':'')+'">'+x.et+'</button>'}).join('')+'</div>':'<div class="warianty"><button class="on" disabled>'+v.et+'</button></div>';
  return '<article class="karta" data-id="'+p.id+'" data-v="'+v0+'"><a class="fot" href="'+B+'produkt/'+p.id+'.html">'+(p.znacznik?'<span class="zn">'+esc(p.znacznik)+'</span>':'')+
   '<img loading="lazy" src="'+B+v.img+'" alt="'+esc(p.nazwa+', '+F.nazwa.toLowerCase()+' '+v.et)+'"></a><div class="op"><div class="lin"><i class="dot" style="background:'+p.kolor+'"></i>'+esc(L.nazwa)+'</div>'+
   '<h3><a href="'+B+'produkt/'+p.id+'.html">'+esc(p.nazwa)+'</a></h3><div class="forma-n">'+esc(F.nazwa.replace(/ 100 ml$/,''))+' · '+esc(p.metoda)+'</div>'+w+
   '<div class="dol"><div class="cena">'+zl(v.cena)+'<small>'+jedn(v)+'</small></div><button class="dodaj">Do koszyka</button></div></div></article>';}
function podepnij(root){$$('.karta',root).forEach(function(k){var p=P[k.dataset.id];
  $$('.warianty button',k).forEach(function(b){b.onclick=function(){var i=+b.dataset.v;k.dataset.v=i;$$('.warianty button',k).forEach(function(x){x.classList.toggle('on',x===b)});
    var v=p.warianty[i];$('.fot img',k).src=B+v.img;$('.cena',k).innerHTML=zl(v.cena)+'<small>'+jedn(v)+'</small>';}});
  $('.dodaj',k).onclick=function(){dodaj(p.id,+k.dataset.v,1);var b=this;b.classList.add('ok');b.textContent='Dodano ✓';setTimeout(function(){b.classList.remove('ok');b.textContent='Do koszyka'},1400);};});}
window.__karta=karta;
$$('[data-karty]').forEach(function(el){el.innerHTML=el.dataset.karty.split(',').map(function(id){return P[id]?karta(P[id]):''}).join('');podepnij(el);});

/* --- wyszukiwarka --- */
var si=$('.szukaj input'),sw=$('.wyniki');
if(si){si.oninput=function(){var q=si.value.trim().toLowerCase();if(q.length<2){sw.classList.remove('on');return}
  var r=S.produkty.filter(function(p){return (p.nazwa+' '+S.linie[p.linia].nazwa+' '+S.formy[p.forma].nazwa+' '+p.cecha).toLowerCase().indexOf(q)>-1}).slice(0,8);
  sw.innerHTML=r.length?r.map(function(p){var v=p.warianty[p.warianty.length-1];return '<a href="'+B+'produkt/'+p.id+'.html"><img src="'+B+v.img+'" alt=""><div>'+esc(p.nazwa)+'<small>'+esc(S.formy[p.forma].nazwa)+' · od '+zl(p.warianty[0].cena)+'</small></div></a>'}).join(''):'<a>Brak wyników dla „'+esc(q)+'”</a>';
  sw.classList.add('on');};
  si.onkeydown=function(e){if(e.key==='Enter'){location.href=B+'sklep.html?q='+encodeURIComponent(si.value)}};
  document.addEventListener('click',function(e){if(!e.target.closest('.szukaj'))sw.classList.remove('on')});}

/* --- sklep: filtry --- */
var grid=$('#sklep-siatka');
if(grid){var u=new URLSearchParams(location.search),q=(u.get('q')||'').toLowerCase();
  if(u.get('forma'))$$('input[name=forma]').forEach(function(i){i.checked=i.value===u.get('forma')});
  if(u.get('linia'))$$('input[name=linia]').forEach(function(i){i.checked=i.value===u.get('linia')});
  function zaz(n){return $$('input[name='+n+']:checked').map(function(i){return i.value})}
  function rysuj(){var f=zaz('forma'),l=zaz('linia'),m=zaz('metoda'),s=$('#sort').value;
    var r=S.produkty.filter(function(p){return (!f.length||f.indexOf(p.forma)>-1)&&(!l.length||l.indexOf(p.linia)>-1)&&
      (!m.length||m.some(function(x){return p.metoda.indexOf(x)===0}))&&(!q||(p.nazwa+' '+p.cecha+' '+S.linie[p.linia].nazwa).toLowerCase().indexOf(q)>-1)});
    if(s==='tanio')r.sort(function(a,b){return a.warianty[0].cena-b.warianty[0].cena});
    if(s==='drogo')r.sort(function(a,b){return b.warianty[0].cena-a.warianty[0].cena});
    if(s==='nazwa')r.sort(function(a,b){return a.nazwa.localeCompare(b.nazwa,'pl')});
    grid.innerHTML=r.length?r.map(karta).join(''):'<div class="pusto">Nic nie pasuje do tych filtrów. <a href="sklep.html">Wyczyść filtry</a></div>';
    podepnij(grid);$('#ile').textContent=r.length+' '+(r.length===1?'produkt':(r.length%10>=2&&r.length%10<=4&&(r.length%100<12||r.length%100>14))?'produkty':'produktów');
    $('#tytul-s').textContent=f.length===1?S.formy[f[0]].nazwa.replace(/ 100 ml$/,'')+(l.length===1?' · '+S.linie[l[0]].nazwa:''):(l.length===1?'Linia '+S.linie[l[0]].nazwa:(q?'Wyniki: „'+u.get('q')+'”':'Wszystkie woski'));}
  $$('.filtry input,#sort').forEach(function(i){i.onchange=rysuj});rysuj();
  var fb=$('.filtry-btn');if(fb)fb.onclick=function(){$('.filtry').classList.toggle('on')};}

/* --- strona produktu --- */
var pr=$('.produkt[data-id]');
if(pr){var p=P[pr.dataset.id],vi=p.warianty.length-1;
  function ustaw(i){vi=i;var v=p.warianty[i];$$('.produkt .warianty button').forEach(function(b){b.classList.toggle('on',+b.dataset.v===i)});
    $$('.cena-p').forEach(function(e){e.innerHTML=zl(v.cena)+'<small>'+jedn(v)+'</small>'});$('.galeria .duze img').src=B+v.img;
    $$('.galeria .male button').forEach(function(b){b.classList.toggle('on',b.dataset.src===v.img)});}
  $$('.produkt .warianty button').forEach(function(b){b.onclick=function(){ustaw(+b.dataset.v)}});
  $$('.galeria .male button').forEach(function(b){b.onclick=function(){$('.galeria .duze img').src=B+b.dataset.src;$$('.galeria .male button').forEach(function(x){x.classList.toggle('on',x===b)})}});
  var li=$('.licznik input');$('.licznik .m').onclick=function(){li.value=Math.max(1,+li.value-1)};$('.licznik .p').onclick=function(){li.value=+li.value+1};
  $$('.kup').forEach(function(b){b.onclick=function(){dodaj(p.id,vi,Math.max(1,+li.value||1));otworz(true)}});ustaw(vi);}

/* --- dobierz wosk --- */
var qz=$('#dobierz');
if(qz){var odp={};
  $$('.opcje',qz).forEach(function(o){$$('button',o).forEach(function(b){b.onclick=function(){$$('button',o).forEach(function(x){x.classList.toggle('on',x===b)});odp[o.dataset.k]=b.dataset.v;licz();}})});
  function licz(){var f=odp.forma,s=odp.skora,k=odp.kto,lin=null,pow='';
    if(k==='men'){lin=['men'];pow='Do depilacji męskiej producent ma osobną linię: Midnight Black i Monsieur Barber.';if(f&&f!=='granulki'){pow+=' Ta linia jest tylko w granulkach.';f='granulki'}}
    else if(s==='wrazliwa'){lin=['senses'];pow=S.linie.senses.opis}
    else if(s==='sucha'){lin=['olive'];pow=S.linie.olive.opis}
    else if(s==='cienkie'){lin=['pearl'];pow=S.linie.pearl.opis}
    else if(s==='normalna'){lin=['premium','essentials'];pow=S.linie.premium.opis}
    var r=S.produkty.filter(function(p){return (!lin||lin.indexOf(p.linia)>-1)&&(!f||f==='x'||p.forma===f)});
    if(k==='cialo'){var rb=r.filter(function(p){return p.id==='rosebud-full-body-granulki'});if(!lin||lin.indexOf('senses')>-1||!f||f==='granulki'){r=S.produkty.filter(function(p){return p.id==='rosebud-full-body-granulki'}).concat(r.filter(function(p){return p.id!=='rosebud-full-body-granulki'}));pow='Do depilacji całego ciała producent poleca Senses Rosebud Full Body: schnie bardzo wolno i długo zostaje elastyczny. '+pow}}
    if(!r.length){r=S.produkty.filter(function(p){return !lin||lin.indexOf(p.linia)>-1});pow+=' W tej formie nie ma tej linii, więc pokazujemy ją w innych formach.'}
    var wq=$('.wynik-q');
    if(!f&&!s&&!k){return}
    wq.innerHTML='<div class="dlaczego"><b>Dlaczego te?</b> '+esc(pow||'Pokazujemy woski w wybranej formie, ze wszystkich linii.')+'</div><div class="siatka">'+r.slice(0,3).map(karta).join('')+'</div>'+(r.length>3?'<p style="margin-top:16px"><a class="btn btn-g" href="sklep.html?'+(f&&f!=='x'?'forma='+f:'')+(lin&&lin.length===1?(f&&f!=='x'?'&':'')+'linia='+lin[0]:'')+'">Zobacz wszystkie pasujące ('+r.length+')</a></p>':'');
    podepnij(wq);if(window.innerWidth<900&&f&&s&&k)wq.scrollIntoView({behavior:'smooth'});}
}

/* --- zamowienie --- */
var zf=$('#zam-form');
if(zf){window.__zam=function(){var k=wez();$('#zam-poz').innerHTML=k.length?k.map(function(a,i){return pozHTML(a,i,0)}).join(''):'<p>Koszyk jest pusty. <a href="sklep.html">Wróć do sklepu</a></p>';};
  var fv=$('#fv');fv.onchange=function(){$('#nip').style.display=fv.checked?'':'none'};
  zf.onsubmit=function(e){e.preventDefault();if(!wez().length){toast('Koszyk jest pusty');return}zf.style.display='none';$('.gotowe').style.display='block';window.scrollTo(0,0);};}
var kf=$('#kontakt-form');if(kf)kf.onsubmit=function(e){e.preventDefault();kf.innerHTML='<div class="gotowe" style="display:block"><h3>Dziękujemy!</h3><p>To wersja pokazowa, więc wiadomość nie została wysłana. W gotowym sklepie trafi prosto na Waszą skrzynkę.</p></div>'};
odswiez();
})();
