/* Contact and sponsor forms: check fields in the browser, then open the visitor's email app with the message ready to send (the site is static, so there is no server to post to). */
{
const f=document.getElementById('contact-form');
if(f){
  const note=document.getElementById('form-note'),btn=f.querySelector('button[type=submit]'),lab=btn.querySelector('b');
  f.elements.form_ts.value=String(Date.now());
  const len=(v,a,b)=>v.trim().length>=a&&v.trim().length<=b;
  const rules={
    name:v=>len(v,2,120)||'Please enter your full name.',
    email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())&&v.length<=200||'Please enter a valid email address.',
    org_type:v=>!!v||'Please choose your organisation type.',
    organisation:(v,el)=>(el.required?len(v,2,160):v.length<=160)||(el.required?'Please enter the name of your company or organisation.':'Please keep this under 160 characters.'),
    position:v=>len(v,2,120)||'Please enter your position.',
    category:v=>['general','business','product','research','support','sponsorship'].includes(v)||'Please choose a category.',
    support_type:v=>!!v||'Please choose the type of support.',
    message:(v,el)=>len(v,10,el.maxLength>0?el.maxLength:5000)||'Please write at least 10 characters.'
  };
  /* only check the fields this form has and the visitor can see */
  const names=Object.keys(rules).filter(n=>f.elements[n]&&f.elements[n].type!=='hidden');
  const shown=el=>!el.closest('.field').hidden;
  const check=name=>{const el=f.elements[name],wrap=el.closest('.field'),err=wrap.querySelector('.err');
    const ok=shown(el)?rules[name](el.value,el):true,bad=ok!==true;
    wrap.classList.toggle('bad',bad);el.setAttribute('aria-invalid',bad);err.textContent=bad?ok:'';return !bad};
  names.forEach(n=>f.elements[n].addEventListener('blur',()=>check(n)));

  /* sponsor form: someone sponsoring as an individual has no company name or position to give */
  const type=f.elements.org_type,orgFields=[...f.querySelectorAll('[data-org]')];
  if(type&&orgFields.length){
    const sync=()=>{const solo=type.value==='individual';
      orgFields.forEach(w=>{w.hidden=solo;const el=w.querySelector('input');el.required=!solo;if(solo){el.value='';w.classList.remove('bad');w.querySelector('.err').textContent=''}})};
    type.addEventListener('change',sync);sync();
  }

  const show=(cls,msg)=>{note.className='notice '+cls;note.textContent=msg;note.focus()};
  f.addEventListener('submit',async e=>{
    e.preventDefault();note.className='notice';
    const ok=names.map(check).every(Boolean);
    if(!ok){f.querySelector('[aria-invalid=true]')?.focus();return}
    /* build the email from the visible fields, using each choice's label rather than its code */
    const lines=[];
    [...f.querySelectorAll('.field')].filter(w=>!w.hidden).forEach(w=>{
      const el=w.querySelector('input,select,textarea'),lb=w.querySelector('label');
      if(!el||!lb||el.name==='message'||!el.value.trim())return;
      const val=el.tagName==='SELECT'?el.options[el.selectedIndex].text:el.value.trim();
      lines.push(lb.textContent.trim()+': '+val)});
    const cat=f.elements.category,catText=cat?(cat.tagName==='SELECT'?cat.options[cat.selectedIndex].text:'Sponsorship'):'Enquiry';
    const subject=(cat&&cat.value==='sponsorship'?'Sponsorship enquiry':catText)+' from '+f.elements.name.value.trim();
    const body=lines.join('\n')+'\n\n'+f.elements.message.value.trim();
    location.href='mailto:'+f.dataset.mail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    show('ok','Your email app should now open with your message ready. Press Send there to reach us. If nothing opened, write to '+f.dataset.mail+'.');
  });
}
}
