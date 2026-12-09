// Shared layout: nav + footer + chat button are injected on every page.
const page = document.body.dataset.page || '';
const links = [['about','About','about.html'],['conditions','Conditions','conditions.html'],['approach','Approach','approach.html'],
  ['gutcheck','Gut Check','gut-check.html'],['learn','Learn','blog.html'],['stories','Stories','index.html#stories'],['contact','Contact','contact.html']];

document.body.insertAdjacentHTML('afterbegin', `
<header class="nav"><div class="wrap">
  <a href="index.html" class="logo"><img src="assets/logo.png" alt="JSV Clinic logo" class="logo-img">JSV Clinic</a>
  <ul id="menu">${links.map(l=>`<li><a href="${l[2]}" class="${page===l[0]?'active':''}">${l[1]}</a></li>`).join('')}</ul>
  <a href="index.html#book" class="btn btn-primary btn-sm">Book Clarity Call – ₹199</a>
  <button class="burger" aria-label="Open menu" aria-expanded="false" onclick="const o=document.getElementById('menu').classList.toggle('open');this.setAttribute('aria-expanded',o);this.innerHTML=o?'✕':'☰'">☰</button>
</div></header>`);

document.body.insertAdjacentHTML('beforeend', `
<footer id="contact-footer"><div class="wrap">
  <div class="final"><h2>Your gut already knows <em>what it needs.</em></h2><p>Let's listen to it together.</p>
  <a href="index.html#book" class="btn btn-primary">Book Your Clarity Call – ₹199</a></div>
  <div class="fgrid">
    <div><div class="brand"><img src="assets/logo.png" alt="" class="footer-logo">JSV Clinic</div><div class="tag">Journey to Self-Vitality</div>
      <form class="join" onsubmit="event.preventDefault();this.innerHTML='<span>Thanks, you are on the list.</span>'"><input type="email" required placeholder="Your email"><button class="btn btn-primary btn-sm">Join</button></form></div>
    <div><h4>Explore</h4><a href="about.html">About</a><a href="conditions.html">Conditions</a><a href="approach.html">Approach</a><a href="gut-check.html">Gut Symptom Check</a><a href="blog.html">Learn</a><a href="index.html#stories">Stories</a><a href="contact.html">Contact</a><a href="index.html#book">Book a call</a></div>
    <div><h4>Conditions</h4><a href="gerd-chronic-acidity.html">GERD &amp; Chronic Acidity</a><a href="gastritis.html">Gastritis</a><a href="h-pylori.html">H. pylori</a><a href="barretts-esophagus.html">Barrett's Esophagus</a><a href="ibs.html">IBS</a><a href="ibd-ulcerative-colitis-crohns.html">IBD: Ulcerative Colitis &amp; Crohn's</a><a href="sibo.html">SIBO</a></div>
    <div><h4>Contact</h4><a href="mailto:hello@jsvclinic.example">hello@jsvclinic.example</a><a href="tel:+919979779744">+91 99797 79744</a><a>JSV Clinic, [Placeholder address], Mumbai, India</a></div>
  </div>
  <div class="legal"><div>The information on this website is educational and is not a substitute for personal medical advice. Do not stop or change any prescribed medicine without medical supervision. Individual results vary.<br><br>© 2026 JSV Clinic. All rights reserved.</div><div style="text-align:right;flex:none;min-width:0">Privacy &nbsp; Terms &nbsp; Medical Disclaimer</div></div>
</div></footer>
<button class="chat" onclick="window.open('https://wa.me/919979779744','_blank')" aria-label="Chat with us on WhatsApp"><span class="chat-ic">💬</span><span class="chat-tx"> Questions? Chat with us</span></button>`);

// nav shadow on scroll
const nav = document.querySelector('.nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), {passive:true});

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.12});
document.querySelectorAll('.rv').forEach(el => io.observe(el));

// self-check counter
const sc = document.querySelector('.checklist');
if (sc) {
  const items = [...sc.children], n = items.length, num = document.getElementById('scoreNum'), bars = document.querySelectorAll('.bars i'), box = document.querySelector('.score');
  sc.addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    li.classList.toggle('on');
    const c = items.filter(i => i.classList.contains('on')).length;
    num.textContent = c; bars.forEach((b, i) => b.classList.toggle('on', i < c)); box.classList.toggle('show', c > 0);
  });
}

// booking calendar (preview)
const cal = document.getElementById('cal');
if (cal) {
  const today = new Date(); let view = new Date(today.getFullYear(), today.getMonth(), 1), picked = null;
  const slotTimes = ['10:00 AM','11:30 AM','2:00 PM','4:30 PM','6:00 PM'];
  const draw = () => {
    const y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    let h = `<div class="cal-head"><button id="pv">‹</button><span>${view.toLocaleString('en',{month:'long'})} ${y}</span><button id="nx">›</button></div><div class="cal-grid">`;
    'SMTWTFS'.split('').forEach(d => h += `<div class="dow">${d}</div>`);
    for (let i = 0; i < first; i++) h += '<div></div>';
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, m, d), off = dt < new Date(today.getFullYear(), today.getMonth(), today.getDate()) || dt.getDay() === 0 || (d * 7 + m) % 11 === 0;
      const key = dt.toDateString();
      h += `<button ${off ? 'disabled' : ''} class="${picked === key ? 'sel' : ''}" data-k="${key}">${d}</button>`;
    }
    h += `</div><div class="legend"><span><i style="background:var(--mint)"></i>Available</span><span><i style="background:var(--green)"></i>Selected</span><span><i style="background:#ddd6c6"></i>Booked / off</span></div>`;
    if (picked) h += `<div class="slots">${slotTimes.map(t => `<button>${t}</button>`).join('')}</div>`;
    cal.innerHTML = h;
    cal.querySelector('#pv').onclick = () => { view = new Date(y, m - 1, 1); draw(); };
    cal.querySelector('#nx').onclick = () => { view = new Date(y, m + 1, 1); draw(); };
    cal.querySelectorAll('.cal-grid button:not(:disabled)').forEach(b => b.onclick = () => { picked = b.dataset.k; draw(); });
    cal.querySelectorAll('.slots button').forEach(b => b.onclick = () => { cal.querySelectorAll('.slots button').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); });
  };
  draw();
}

// contact form (no backend yet)
const cf = document.getElementById('contactForm');
if (cf) cf.addEventListener('submit', e => { e.preventDefault(); cf.innerHTML = '<h3>Thank you.</h3><p>We have received your message and will reply within one working day.</p>'; });

// polish: main landmark target, reading progress, mobile CTA bar, close menu on nav
(function(){
  const first=document.querySelector('body>section,body>article,body>.page-hero'); if(first&&!document.getElementById('main')) first.id='main';
  document.querySelectorAll('#menu a').forEach(a=>a.addEventListener('click',()=>document.getElementById('menu').classList.remove('open')));
  if(document.querySelector('.prose')){
    document.body.insertAdjacentHTML('afterbegin','<div class="readbar"><i></i></div>');
    const bar=document.querySelector('.readbar i');
    addEventListener('scroll',()=>{const d=document.documentElement;bar.style.width=Math.min(100,scrollY/(d.scrollHeight-innerHeight)*100)+'%'},{passive:true});
  }
  if(page!=='gutcheck') document.body.insertAdjacentHTML('beforeend','<div class="mbar"><a href="gut-check.html" class="btn btn-ghost btn-sm">Gut Check</a><a href="index.html#book" class="btn btn-primary btn-sm">Book call · ₹199</a></div>');
  const hubBtns=[...document.querySelectorAll('.hub-nav button[data-hub]')];
  if(hubBtns.length){
    const show=id=>{
      hubBtns.forEach(b=>{
        const on=b.dataset.hub===id;
        b.classList.toggle('on',on);
        b.setAttribute('aria-selected',on?'true':'false');
      });
      document.querySelectorAll('[data-panel]').forEach(p=>p.classList.toggle('on',p.dataset.panel===id));
    };
    hubBtns.forEach(b=>b.addEventListener('click',()=>{
      show(b.dataset.hub);
      history.replaceState(null,'','#'+b.dataset.hub);
    }));
    const initial=(location.hash||'#articles').slice(1);
    show(hubBtns.some(b=>b.dataset.hub===initial)?initial:'articles');
  }
})();
