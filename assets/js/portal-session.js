(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const KEY='traxpbj_portal_session_v277';
  let user=null,provider='',boot=null,restoring=null,generation=0,lastPokjaTeams=[];
  const norm=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/\s*-\s*\d+(?:\.\d+){2,}\s*$/,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const scoped=()=>!!user&&['PPK','OPD'].includes(user.role);
  // Keanggotaan Pokja tetap mengikuti data Admin; tak ada pilihan tim saat login.
  const pokjaLabel=(u=user)=>u?.role==='POKJA'?'POKJA PEMILIHAN':'';
  const pokjaMemberships=(u=user,teams=boot?.dashboard?.pokja||lastPokjaTeams)=>{
    if(u?.role!=='POKJA')return [];
    const ids=Array.isArray(u.pokja_ids)?u.pokja_ids:(u.pokja_id?[u.pokja_id]:[]);
    const known=[...(teams||[]),...lastPokjaTeams],seen=new Set();
    return ids.map(id=>{
      const key=String(id||'');
      if(!key||seen.has(key))return null;
      seen.add(key);
      const team=known.find(p=>String(p.pokja_id)===key);
      return {id:key,nama:String(team?.nama||'Pokja belum dimuat'),year:team?.year?Number(team.year):null};
    }).filter(Boolean).sort((a,b)=>(Number(a.year)||9999)-(Number(b.year)||9999)||a.nama.localeCompare(b.nama,'id',{numeric:true}));
  };
  let pokjaModal=null,pokjaModalTrigger=null,pokjaModalKeydown=null;
  function closePokjaMembershipModal(restoreFocus=true){
    if(!pokjaModal)return;
    const trigger=pokjaModalTrigger;
    pokjaModal.remove();pokjaModal=null;pokjaModalTrigger=null;
    if(pokjaModalKeydown)document.removeEventListener('keydown',pokjaModalKeydown);
    pokjaModalKeydown=null;
    if(restoreFocus&&trigger?.isConnected)trigger.focus();
  }
  function renderPokjaMembershipModal(){
    const list=pokjaModal?.querySelector('#portalPokjaMembershipList');if(!list)return;
    list.replaceChildren();
    const teams=pokjaMemberships();
    if(!teams.length){
      const empty=document.createElement('p');empty.className='portal-pokja-membership-empty';
      empty.textContent='Akun belum terdaftar sebagai anggota Pokja aktif.';
      list.appendChild(empty);return;
    }
    const years=new Map();
    teams.forEach(t=>{const year=t.year?String(t.year):'Belum tersedia';if(!years.has(year))years.set(year,[]);years.get(year).push(t)});
    for(const [year,items] of years){
      const group=document.createElement('section');group.className='portal-pokja-membership-year';
      const h=document.createElement('h3');h.textContent=year==='Belum tersedia'?'Tahun Anggaran belum dimuat':'TA '+year;
      const ul=document.createElement('ul');
      items.forEach(item=>{const li=document.createElement('li');li.textContent=item.nama;ul.appendChild(li)});
      group.append(h,ul);list.appendChild(group);
    }
  }
  function openPokjaMembershipModal(trigger){
    if(provider!=='pbj'||user?.role!=='POKJA')return;
    if(pokjaModal){pokjaModal.querySelector('[data-close-pokja-membership]')?.focus();return;}
    pokjaModalTrigger=trigger||document.activeElement;
    const overlay=document.createElement('div');overlay.id='portalPokjaMembershipDialog';
    overlay.className='portal-pokja-membership-overlay';
    // Konten tetap; nama Pokja dimasukkan lewat textContent, bukan HTML akun.
    overlay.innerHTML='<div class="portal-pokja-membership-card" role="dialog" aria-modal="true" aria-labelledby="portalPokjaMembershipTitle"><div class="portal-pokja-membership-head"><div><small>KEANGGOTAAN AKUN</small><h2 id="portalPokjaMembershipTitle">Pokja Pemilihan</h2><p>Tim yang ditetapkan oleh Admin UKPBJ.</p></div><button type="button" data-close-pokja-membership aria-label="Tutup daftar Pokja" title="Tutup">×</button></div><div id="portalPokjaMembershipList" class="portal-pokja-membership-list"></div></div>';
    overlay.addEventListener('click',e=>{if(e.target===overlay||e.target.closest?.('[data-close-pokja-membership]'))closePokjaMembershipModal()});
    pokjaModalKeydown=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePokjaMembershipModal();return}
      if(e.key==='Tab'){e.preventDefault();overlay.querySelector('[data-close-pokja-membership]')?.focus()}
    };
    // Listener capture mencegah Escape jatuh ke dialog login yang terpisah.
    document.addEventListener('keydown',pokjaModalKeydown,true);
    document.body.appendChild(overlay);pokjaModal=overlay;
    renderPokjaMembershipModal();
    overlay.querySelector('[data-close-pokja-membership]')?.focus();
  }
  const opd=()=>scoped()?String(user.opd||'').trim():'';
  const matches=name=>!scoped()||!!opd()&&norm(name)===norm(opd());
  const filter=(rows,name=x=>x.name)=>(rows||[]).filter(r=>matches(name(r)));
  function scopeBucket(value={}){
    if(!scoped())return value;
    const rows=filter(value.satker),out={...value,satker:rows};
    for(const key of ['planningPackages','planningValue','realizationPackages','realizationValue'])out[key]=rows.reduce((n,r)=>n+(Number(r[key])||0),0);
    return out;
  }
  function scopeYear(value,details={}){
    if(!value||!scoped())return value;
    const out=scopeBucket(value),methods=Object.entries(details).map(([name,years])=>({name,...scopeBucket(years[value.year]||{})}));
    out.planningMethods=methods.map(m=>({name:m.name,packages:m.planningPackages,value:m.planningValue})).filter(m=>m.packages||m.value);
    out.realizationMethods=methods.map(m=>({name:m.name,packages:m.realizationPackages,value:m.realizationValue})).filter(m=>m.packages||m.value);
    return out;
  }
  function scopeItkp(value){
    if(!value||!scoped())return value;
    const rows=filter(value.rows),city=rows[0]||{name:opd()||'OPD belum ditetapkan',totalScore:0,percentages:[],scores:[],pairs:[]};
    return {...value,rows,city,average:city.totalScore,metrics:(value.metrics||[]).map((m,i)=>({...m,value:city.percentages?.[i]||0,score:city.scores?.[i]||0,pair:city.pairs?.[i]||{num:0,den:0}}))};
  }
  function header(){
    const label=$('[data-portal-label]');if(label)label.textContent=user?(user.nama||'Akun'):'Login';
    const entry=$('[data-portal-login]');if(entry)entry.setAttribute('aria-label',user?'Buka akun':'Login');
    const banner=$('#portalScope');if(banner){
      const isPokja=provider==='pbj'&&user?.role==='POKJA',scope=scoped();
      banner.hidden=!(scope||isPokja);banner.replaceChildren();
      if(isPokja){
        const button=document.createElement('button');button.type='button';button.className='portal-pokja-membership-trigger';
        button.textContent=pokjaLabel();button.setAttribute('aria-haspopup','dialog');
        button.setAttribute('aria-controls','portalPokjaMembershipDialog');
        button.title='Klik untuk melihat keanggotaan Pokja';
        button.addEventListener('click',()=>openPokjaMembershipModal(button));
        banner.appendChild(button);if(pokjaModal)pokjaModalTrigger=button;
        banner.removeAttribute('role');banner.removeAttribute('title');
      }else{banner.textContent=scope?(opd()||'OPD akun belum ditetapkan'):'';banner.setAttribute('role','status');banner.title=scope?'Satuan kerja aktif':'';}
    }
  }
  function accept(next,data=null,source='pbj'){
    generation++;
    const changed=JSON.stringify(user)!==JSON.stringify(next)||provider!==(next?source:'');
    user=next||null;provider=user?source:'';boot=data||null;if(Array.isArray(data?.dashboard?.pokja)){const byId=new Map(lastPokjaTeams.map(t=>[String(t.pokja_id),t]));data.dashboard.pokja.forEach(t=>byId.set(String(t.pokja_id),t));lastPokjaTeams=[...byId.values()];}
    if(!user||provider!=='pbj'||user.role!=='POKJA')closePokjaMembershipModal(false);else if(pokjaModal)renderPokjaMembershipModal();
    try{if(user)sessionStorage.setItem(KEY,JSON.stringify({user,provider}));else sessionStorage.removeItem(KEY);}catch(_){}
    header();
    if(changed||data)document.dispatchEvent(new CustomEvent('trax:session-change',{detail:{user,provider,bootstrap:boot}}));
  }
  function setPasswordVisibility(visible){
    const field=$('#portalPassword'),toggle=$('#portalPasswordToggle');if(!field||!toggle)return;
    field.type=visible?'text':'password';
    toggle.setAttribute('aria-pressed',String(visible));
    toggle.setAttribute('aria-label',visible?'Sembunyikan password':'Lihat password');
    toggle.title=visible?'Sembunyikan password':'Lihat password';
  }
  function open(){
    const dialog=$('#portalLogin');if(!dialog)return;
    setPasswordVisibility(false);
    const account=$('#portalAccount'),form=$('#portalLoginForm');if(account)account.hidden=!user;if(form)form.hidden=!!user;
    const name=$('#portalAccountName'),office=$('#portalAccountOffice');if(name)name.textContent=user?.nama||'';if(office)office.textContent=user?.role==='POKJA'?pokjaLabel():(user?.opd||user?.role||'');
    const editor=$('#portalPasswordEditor');if(editor)editor.hidden=true;
    const changeBtn=$('#portalChangePassword');if(changeBtn)changeBtn.hidden=provider!=='pbj'||!user;
    const cms=$('#portalContentManager');if(cms)cms.hidden=provider!=='content';
    const selection=$('#portalSelectionLink');if(selection)selection.hidden=provider==='content';
    dialog.hidden=false;dialog.setAttribute('aria-hidden','false');setTimeout(()=>$(user?'#portalLogout':'#portalUsername')?.focus(),0);
  }
  function close(){setPasswordVisibility(false);const d=$('#portalLogin');if(d){d.hidden=true;d.setAttribute('aria-hidden','true')}}
  const AUTH_PHASES=[
    ['Sedang masuk','Memeriksa akun dan hak akses'],
    ['Akses diterima','Membuka ruang kerja'],
    ['Ruang kerja siap','Data dimuat saat dibutuhkan']
  ];
  function setAuthPhase(step,success=false){
    const progress=$('#portalLoginProgress'),title=$('#portalAuthTitle'),text=$('#portalAuthText');
    if(!progress)return;
    progress.classList.toggle('is-success',success);
    const phase=success?['Akses siap','Ruang kerja siap digunakan']:AUTH_PHASES[Math.max(0,Math.min(AUTH_PHASES.length-1,step))];
    if(title)title.textContent=phase[0];if(text)text.textContent=phase[1];
    progress.querySelectorAll?.('.portal-auth-dots i')?.forEach((dot,i)=>dot.classList.toggle('active',success||i<=step));
  }
  function loginBusy(on){
    const form=$('#portalLoginForm'),progress=$('#portalLoginProgress');
    form?.classList.toggle('authenticating',on);form?.setAttribute('aria-busy',String(on));if(progress)progress.hidden=!on;
    for(const id of ['#portalProvider','#portalUsername','#portalPassword','#portalPasswordToggle']){const el=$(id);if(el)el.disabled=on;}
    if(on)setAuthPhase(0,false);
    else if(progress)progress.classList.toggle('is-success',false);
  }
  async function logout(){
    const pbj=window.TRAXPBJ_SELECTION_API,content=window.TRAXPBJ_API;
    if(pbj?.hasSession()){const token=pbj.token();pbj.call('logout',{token},{auth:false}).catch(()=>{});pbj.setToken('');}
    if(content?.hasSession()){const token=sessionStorage.getItem('traxpbj_admin_token');content.post('logout',{token},{token:false,emit:false}).catch(()=>{});content.clearSession();}
    for(const key of ['traxpbj_selection_bootstrap_v275','traxpbj_selection_bootstrap_v276','traxpbj_selection_bootstrap_v277','traxpbj_selection_bootstrap_v2713','traxpbj_selection_bootstrap_v2902','traxpbj_selection_bootstrap_v2905','traxpbj_selection_bootstrap_v2907','traxpbj_selection_bootstrap_v2910','traxpbj_selection_bootstrap_v2911','traxpbj_selection_bootstrap_v2914'])sessionStorage.removeItem(key);
    accept(null);close();
  }
  async function restore(){
    if(restoring)return restoring;
    restoring=(async()=>{
      const api=window.TRAXPBJ_SELECTION_API;
      let cached=null;try{cached=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch(_){}
      if(api?.hasSession()){
        let cachedBoot=null;try{const box=JSON.parse(sessionStorage.getItem('traxpbj_selection_bootstrap_v2914')||'null');if(box?.data&&Date.now()-Number(box.at||0)<10*60*1000)cachedBoot=box.data;}catch(_){}
        if(cached?.provider==='pbj')accept(cached.user,cachedBoot,'pbj');
        const started=generation,token=api.token();
        const current=()=>started===generation&&token===api.token();
        try{
          // v29.11: semua akun dipulihkan lewat snapshot ringan, tanpa Report INAPROC penuh.
          const r=await api.call('bootstrapFast',{year:'ALL',status:'',search:''});
          if(!current())return null;accept(r.data.user,r.data,'pbj');return r.data;
        }
        catch(e){if(!current())return null;if(/sesi|akun tidak aktif|masuk kembali/i.test(e.message||'')){api.setToken('');accept(null);}else{const hint=$('#portalConnection');if(hint)hint.textContent='Koneksi belum tersedia. Data akan diperbarui saat tersambung.';}return null;}
      }
      if(window.TRAXPBJ_API?.hasSession()){accept({user_id:'content-admin',nama:'Admin Konten',role:'ADMIN_CONTENT'},null,'content');return null;}
      accept(null);return null;
    })().finally(()=>{restoring=null});return restoring;
  }
  async function primeSelectionBootstrap(expectedUser){
    const api=window.TRAXPBJ_SELECTION_API;if(!api?.hasSession()||!expectedUser)return;
    const expectedId=String(expectedUser.user_id||''),expectedToken=api.token();
    try{
      const r=await api.call('bootstrapFast',{status:'',search:''},{timeoutMs:15000});
      if(expectedToken!==api.token()||String(user?.user_id||'')!==expectedId)return;
      accept(r.data?.user||expectedUser,r.data||null,'pbj');
    }catch(e){if(/aksi tidak dikenal/i.test(String(e?.message||'')))return;}
  }
  window.TRAXPBJ_SESSION={getUser:()=>user,getBootstrap:()=>boot,getProvider:()=>provider,scoped,opd,matches,filter,scopeBucket,scopeYear,scopeItkp,accept,open,close,logout,restore};
  if(!document.getElementById('portalLogin'))return;
  $('[data-portal-login]')?.addEventListener('click',e=>{e.preventDefault();open()});
  document.querySelectorAll('[data-close-portal]').forEach(b=>b.addEventListener('click',close));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  $('#portalLogout')?.addEventListener('click',logout);
  $('#portalChangePassword')?.addEventListener('click',()=>{const el=$('#portalPasswordEditor');if(el){el.hidden=!el.hidden;if(!el.hidden)$('#portalOldPassword')?.focus()}});
  $('#portalPasswordCancel')?.addEventListener('click',()=>{$('#portalPasswordEditor').hidden=true;for(const id of ['#portalOldPassword','#portalNewPassword','#portalRepeatPassword']){if($(id))$(id).value=''}});
  $('#portalPasswordSave')?.addEventListener('click',async()=>{
    const old=$('#portalOldPassword')?.value||'',next=$('#portalNewPassword')?.value||'',repeat=$('#portalRepeatPassword')?.value||'',msg=$('#portalPasswordMessage'),btn=$('#portalPasswordSave');
    if(!old||next.length<8||next!==repeat){msg.textContent=next!==repeat?'Ulangi password baru belum sama.':'Isi password lama dan password baru minimal 8 karakter.';return;}
    btn.disabled=true;msg.textContent='Menyimpan password…';
    try{await window.TRAXPBJ_SELECTION_API.call('changeOwnPassword',{currentPassword:old,newPassword:next});
      await logout();open();const err=$('#portalError');if(err)err.textContent='Password berhasil diubah. Silakan masuk lagi dengan password baru.';
    }catch(e){msg.textContent=e.message||'Gagal mengganti password.';}finally{btn.disabled=false;}
  });

  $('#portalPasswordToggle')?.addEventListener('click',()=>setPasswordVisibility($('#portalPassword')?.type==='password'));
  $('#portalSelectionLink')?.addEventListener('click',()=>{close();document.dispatchEvent(new CustomEvent('trax:open-control-room',{detail:{module:'selection'}}))});
  $('#portalProvider')?.addEventListener('change',()=>{const content=$('#portalProvider').value==='content';$('#portalUsernameField').hidden=content;$('#portalUsername').required=!content;});
  $('#portalLoginForm')?.addEventListener('submit',async e=>{
    e.preventDefault();const button=$('#portalSubmit'),error=$('#portalError');if(button.disabled)return;
    const mode=$('#portalProvider').value,username=$('#portalUsername').value.trim(),password=$('#portalPassword').value;
    button.disabled=true;button.textContent='Masuk…';error.textContent='';loginBusy(true);setAuthPhase(1,false);
    try{
      if(mode==='content'){
        await window.TRAXPBJ_API.login(password);
        window.TRAXPBJ_SELECTION_API?.setToken('');
        accept({user_id:'content-admin',nama:'Admin Konten',role:'ADMIN_CONTENT'},null,'content');
      }else{
        const result=await window.TRAXPBJ_SELECTION_API.login(username,password);
        window.TRAXPBJ_API?.clearSession();accept(result.data,result.bootstrap||null,'pbj');
        if(!result.bootstrap)setTimeout(()=>primeSelectionBootstrap(result.data),0);
      }
      $('#portalPassword').value='';setAuthPhase(2,false);setAuthPhase(AUTH_PHASES.length-1,true);
      close();
      if(mode==='content'&&new URLSearchParams(location.search).get('next')==='admin')location.href='../admin/';
    }catch(err){error.textContent=err.message||'Login gagal.';}
    finally{loginBusy(false);button.disabled=false;button.textContent='Masuk';}
  });
  document.addEventListener('trax:session-expired',()=>{window.TRAXPBJ_SELECTION_API?.setToken('');accept(null)});
  restore().finally(()=>{const params=new URLSearchParams(location.search);if(params.has('login')&&!user){if(params.get('next')==='admin'){$('#portalProvider').value='content';$('#portalUsernameField').hidden=true;$('#portalUsername').required=false;}open();}});
})();
