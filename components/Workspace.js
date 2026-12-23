'use client';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, CheckCircle2, ClipboardList, Download, FileText, LayoutDashboard, LogOut, Plus, Sparkles, UserRound, Mail, LockKeyhole, Menu, X, CircleHelp, CalendarDays, Pencil, Trash2, ExternalLink, ChevronRight, Eye, EyeOff, MapPin, Check, Target, Clock3, Loader2, Search, PanelLeftClose } from 'lucide-react';
import { getSupabase } from '../lib/supabase';

const blankResume = { name: '', headline: '', email: '', phone: '', city: '', linkedin: '', summary: '', education: '', experience: '', skills: '', languages: '' };
const demoResume = { name: 'Mariana Silva', headline: 'Assistente administrativa', email: 'mariana@example.com', phone: '(11) 99999-0000', city: 'São Paulo, SP', linkedin: '', summary: 'Profissional organizada, comunicativa e comprometida, em busca de uma oportunidade para desenvolver minhas habilidades administrativas e contribuir com a equipe.', education: 'Ensino Médio completo — 2025', experience: 'Organização de documentos e atendimento ao público em projeto voluntário.', skills: 'Pacote Office, Comunicação, Organização, Atendimento', languages: 'Português — nativo' };
const demoApps = [
  {id:'demo-1',company:'Horizonte Serviços',role:'Assistente administrativa',status:'Enviada',applied_on:'2026-12-19',url:'',notes:'Currículo enviado.'},
  {id:'demo-2',company:'Studio Alvorada',role:'Auxiliar de atendimento',status:'Entrevista',applied_on:'2026-12-21',url:'',notes:'Preparar apresentação profissional.'},
];
const statuses = ['Salva','Enviada','Entrevista','Proposta','Encerrada'];
const statusClass = {Salva:'gray',Enviada:'blue',Entrevista:'amber',Proposta:'green',Encerrada:'gray'};
const fields = [
  ['name','Nome completo','Seu nome'],['headline','Objetivo profissional','Ex.: Assistente administrativo'],['email','E-mail de contato','seu@email.com','email'],['phone','Telefone','(00) 00000-0000'],['city','Cidade e estado','Ex.: São Paulo, SP'],['linkedin','LinkedIn ou portfólio (opcional)','Endereço do seu perfil'],
];
const longFields = [
  ['summary','Resumo profissional','Apresente suas principais habilidades e o tipo de oportunidade que busca.'],
  ['experience','Experiências e projetos','Inclua empresa, função, período e atividades. Vale citar projetos e trabalho voluntário.'],
  ['education','Formação e cursos','Informe instituição, curso e período.'],
  ['skills','Habilidades','Ex.: Excel, organização, comunicação.'],
  ['languages','Idiomas (opcional)','Ex.: Português — nativo; inglês — básico.'],
];
const localDate = () => new Date().toLocaleDateString('en-CA');
const formatDate = value => value ? new Date(value+'T12:00:00').toLocaleDateString('pt-BR') : '—';
const emptyApplication = () => ({ company:'',role:'',status:'Enviada',applied_on:localDate(),url:'',notes:'' });
const safeUrl = value => { try { const u = new URL(value); return ['http:','https:'].includes(u.protocol) ? u.href : null; } catch { return null; } };
const errorMessage = error => {
  const msg = error?.message || '';
  if (/invalid login credentials/i.test(msg)) return 'E-mail ou senha incorretos.';
  if (/email not confirmed/i.test(msg)) return 'Confirme seu e-mail antes de acessar.';
  if (/rate limit|too many requests/i.test(msg)) return 'Muitas tentativas. Aguarde alguns minutos.';
  if (/password/i.test(msg) && /short|least|weak/i.test(msg)) return 'Use uma senha com pelo menos 8 caracteres.';
  if (/already registered/i.test(msg)) return 'Este e-mail já está cadastrado.';
  return 'Não foi possível concluir. Confira os dados e tente novamente.';
};
const readDemo = (key, fallback) => { try { const value=localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch {return fallback;} };
const storeDemo=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
function Logo({compact=false}) {return <div className="brand"><div className="brand-mark"><ArrowUpRight size={25} strokeWidth={2.8}/></div>{!compact&&<span>primeira<span className="brand-accent">vaga.</span></span>}</div>;}
function Button({children,icon:Icon,kind='primary',className='',...props}){return <button className={'button '+kind+' '+className} {...props}>{Icon&&<Icon size={17} strokeWidth={2}/>}<span>{children}</span></button>;}
function InputField({name,label,placeholder,type='text',value,onChange,required=false,maxLength=160}) {return <label className="field"><span>{label}</span><input name={name} type={type} value={value} placeholder={placeholder} onChange={onChange} required={required} maxLength={maxLength}/></label>;}
function ResumePaper({resume}) {
  const contact=[resume.email,resume.phone,resume.city,resume.linkedin].filter(Boolean);
  const sections=[['Resumo profissional',resume.summary],['Experiência profissional',resume.experience],['Formação e cursos',resume.education],['Habilidades',resume.skills],['Idiomas',resume.languages]];
  return <article className="document-paper"><header><h2>{resume.name||'Seu nome completo'}</h2><p className="document-headline">{resume.headline||'Seu objetivo profissional'}</p>{contact.length>0&&<div className="document-contact">{contact.map((x,i)=><span key={i}>{x}</span>)}</div>}</header>{sections.map(([title,value])=>(value?.trim()||title==='Resumo profissional')&&<section key={title}><h3>{title}</h3><p>{value||'Seu resumo profissional aparecerá aqui.'}</p></section>)}</article>;
}
function AuthScreen({authMode,setAuthMode,onDemo,onAuth,configAvailable,recovery}) {
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState(null);
  useEffect(()=>{setNotice(null);setPassword('');},[authMode]);
  const mode = recovery?'recovery':authMode;
  const submit=async e=>{
    e.preventDefault();setNotice(null);setBusy(true);
    try{
      const sb=getSupabase();if(!sb)throw Error('Missing configuration');
      let result;
      if(mode==='signup')result=await sb.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:window.location.origin}});
      else if(mode==='forgot')result=await sb.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin});
      else if(mode==='recovery')result=await sb.auth.updateUser({password});
      else result=await sb.auth.signInWithPassword({email,password});
      if(result.error)throw result.error;
      if(mode==='signup'&&!result.data?.session)setNotice({kind:'success',text:'Confira sua caixa de entrada para confirmar seu cadastro e acessar a plataforma.'});
      else if(mode==='forgot')setNotice({kind:'success',text:'Se este e-mail estiver cadastrado, enviaremos as instruções para redefinir a senha.'});
      else {onAuth(result.data?.session,mode==='recovery');setNotice({kind:'success',text:'Tudo certo!'});}
    }catch(error){setNotice({kind:'error',text:errorMessage(error)});}
    finally{setBusy(false);}
  };
  const title={login:'Bem-vindo de volta.',signup:'Comece sua jornada.',forgot:'Recupere sua senha.',recovery:'Crie sua nova senha.'}[mode];
  return <main className="entry"><section className="entry-left"><Logo/><div className="entry-content"><div className="entry-kicker"><span className="green-dot"/> Seu próximo passo profissional</div><h1>{title}</h1><p className="muted entry-description">{mode==='signup'?'Crie sua conta para preparar seu currículo e organizar a busca por emprego.':mode==='forgot'?'Informe o e-mail cadastrado.':mode==='recovery'?'Escolha uma senha segura para continuar.':'Acesse seu espaço para organizar sua busca de emprego.'}</p>
  {!configAvailable&&<div className="notice error">Serviço de autenticação temporariamente indisponível. A demonstração continua disponível.</div>}
  <form onSubmit={submit} className="auth-form">
    {mode==='signup'&&<InputField label="Nome completo" name="name" placeholder="Como quer ser chamado?" value={name} onChange={e=>setName(e.target.value)} required/>}
    {mode!=='recovery'&&<label className="field"><span>E-mail</span><div className="input-icon"><Mail size={18}/><input type="email" autoComplete="email" placeholder="seu@email.com" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254}/></div></label>}
    {mode!=='forgot'&&<label className="field"><span>Senha</span><div className="input-icon"><LockKeyhole size={18}/><input type={show?'text':'password'} minLength={mode==='login'?1:8} maxLength={128} required value={password} autoComplete={mode==='login'?'current-password':'new-password'} placeholder={mode==='login'?'Digite sua senha':'No mínimo 8 caracteres'} onChange={e=>setPassword(e.target.value)}/><button type="button" className="icon-button" aria-label={show?'Ocultar senha':'Mostrar senha'} onClick={()=>setShow(v=>!v)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>}
    {mode==='login'&&<button type="button" className="text-button right" onClick={()=>setAuthMode('forgot')}>Esqueci minha senha</button>}
    {notice&&<div className={'notice '+notice.kind} role="status">{notice.text}</div>}
    <Button type="submit" className="wide" disabled={busy||!configAvailable} icon={busy?Loader2:ArrowRight}>{busy?'Aguarde…':({login:'Entrar na minha conta',signup:'Criar minha conta',forgot:'Enviar instruções',recovery:'Salvar nova senha'}[mode])}</Button>
  </form>
  {mode!=='recovery'&&<><div className="auth-switch">{mode==='login'?<>Ainda não tem conta? <button className="text-button" onClick={()=>setAuthMode('signup')}>Criar conta</button></>:<>Já tem uma conta? <button className="text-button" onClick={()=>setAuthMode('login')}>Entrar</button></>}</div><div className="auth-divider"><span/>ou<span/></div><Button kind="secondary" onClick={onDemo} icon={Eye} className="wide">Explorar demonstração</Button></>}
  </div><footer className="entry-footer">Primeira Vaga · Seu espaço de carreira</footer></section>
  <section className="entry-right"><div className="entry-visual"><div className="visual-copy"><h2>Oportunidades começam com preparo.</h2><p>Um só lugar para seu currículo e suas candidaturas.</p></div><div className="mock-folio"><div className="mock-top"><div className="mock-icon"><FileText size={22}/></div><div><strong>Meu currículo</strong><small>Pronto para sua próxima vaga</small></div><span className="mock-check"><Check size={18}/></span></div><div className="mock-paper"><h3>Mariana Silva</h3><p>Assistente administrativa</p><div className="mock-rule"/><div className="mock-lines"><span/><span/><span/></div><div className="mock-subtitle">Formação e competências</div><div className="mock-lines short"><span/><span/></div></div><div className="mock-meta"><span><CheckCircle2 size={15}/> Informações organizadas</span><span>PDF</span></div></div><div className="mock-opportunity"><div className="mock-icon green"><BriefcaseBusiness size={22}/></div><div><strong>Minha próxima oportunidade</strong><small>Entrevista agendada</small></div><ChevronRight size={18}/></div></div></section></main>;
}
function ResumeEditor({resume,setResume,onSave,busy,saveNote,demo}) {
  const [tab,setTab]=useState('edit');
  return <div className="page"><div className="page-heading"><div><div className="eyebrow">Sua preparação</div><h1>Meu currículo</h1><p>Organize suas informações e visualize seu currículo profissional.</p></div><div className="heading-actions"><Button kind="secondary" icon={Download} onClick={()=>window.print()}>Baixar PDF</Button><Button icon={Check} onClick={onSave} disabled={busy}>{busy?'Salvando…':'Salvar currículo'}</Button></div></div>
  {saveNote&&<div className={'notice '+saveNote.kind} role="status">{saveNote.text}</div>}
  <div className="editor-switch"><button className={tab==='edit'?'selected':''} onClick={()=>setTab('edit')}>Editar informações</button><button className={tab==='preview'?'selected':''} onClick={()=>setTab('preview')}>Pré-visualização</button></div>
  <div className={'resume-layout '+(tab==='preview'?'preview-selected':'edit-selected')}><section className="card resume-fields"><div className="section-heading"><UserRound size={20}/><div><h2>Informações pessoais</h2><p>Use apenas os dados de contato que deseja compartilhar.</p></div></div><div className="field-grid">{fields.map(([key,label,placeholder,type])=><InputField key={key} name={key} label={label} placeholder={placeholder} type={type} value={resume[key]} onChange={e=>setResume(r=>({...r,[key]:e.target.value}))} maxLength={key==='linkedin'?300:160}/>)}</div><div className="section-heading section-divider"><BriefcaseBusiness size={20}/><div><h2>Trajetória profissional</h2><p>Seja verdadeiro e destaque projetos, cursos e experiências relevantes.</p></div></div>{longFields.map(([key,label,placeholder])=><label className="field" key={key}><span>{label}</span><textarea value={resume[key]} maxLength={3000} rows={key==='summary'?4:3} placeholder={placeholder} onChange={e=>setResume(r=>({...r,[key]:e.target.value}))}/></label>)}
  <div className="form-bottom"><Button kind="primary" icon={Check} onClick={onSave} disabled={busy}>Salvar informações</Button><p className="muted tiny">{demo?'A demonstração salva apenas neste navegador.':'Seu currículo fica salvo na sua conta.'}</p></div></section><section className="preview-column"><div className="preview-toolbar"><span><Eye size={17}/> Pré-visualização</span><span className="neutral-badge">Modelo clássico</span></div><ResumePaper resume={resume}/><p className="muted tiny preview-tip">Para gerar um PDF, escolha “Salvar como PDF” na janela de impressão.</p></section></div></div>;
}
function ApplicationModal({draft,onClose,onSave,busy,error}) {
  const [form,setForm]=useState(draft);
  const patch=(key,value)=>setForm(f=>({...f,[key]:value}));
  return <div className="modal-backdrop" onClick={e=>{if(e.target===e.currentTarget)onClose();}}><section className="modal card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><h2 id="modal-title">{draft.id?'Editar candidatura':'Nova candidatura'}</h2><p>Registre os detalhes da oportunidade.</p></div><button className="icon-button" onClick={onClose} aria-label="Fechar"><X size={22}/></button></div><form onSubmit={e=>{e.preventDefault();onSave(form);}}><InputField label="Cargo ou vaga" name="role" placeholder="Ex.: Auxiliar administrativo" value={form.role} onChange={e=>patch('role',e.target.value)} required/><InputField label="Empresa" name="company" placeholder="Nome da empresa" value={form.company} onChange={e=>patch('company',e.target.value)} required/><div className="field-grid"><label className="field"><span>Status</span><select value={form.status} onChange={e=>patch('status',e.target.value)}>{statuses.map(x=><option key={x}>{x}</option>)}</select></label><label className="field"><span>Data</span><input type="date" value={form.applied_on} onChange={e=>patch('applied_on',e.target.value)} required/></label></div><InputField label="Link da vaga (opcional)" name="url" placeholder="https://…" value={form.url} onChange={e=>patch('url',e.target.value)} type="url" maxLength={2000}/><label className="field"><span>Anotações (opcional)</span><textarea rows={3} value={form.notes} onChange={e=>patch('notes',e.target.value)} maxLength={4000} placeholder="Contatos, próximos passos, detalhes…"/></label>{error&&<div className="notice error" role="alert">{error}</div>}<div className="modal-actions"><Button kind="secondary" onClick={onClose} type="button">Cancelar</Button><Button icon={Check} type="submit" disabled={busy}>{busy?'Salvando…':'Salvar candidatura'}</Button></div></form></section></div>;
}
function Applications({applications,setModal,onDelete,onStatus,notice}) {
  const [filter,setFilter]=useState('Todas'),[search,setSearch]=useState('');
  const filtered=applications.filter(a=>(filter==='Todas'||a.status===filter)&&[a.role,a.company].join(' ').toLowerCase().includes(search.toLowerCase()));
  return <div className="page"><div className="page-heading"><div><div className="eyebrow">Sua jornada</div><h1>Minhas candidaturas</h1><p>Acompanhe cada oportunidade e seus próximos passos.</p></div><Button icon={Plus} onClick={()=>setModal(emptyApplication())}>Nova candidatura</Button></div>{notice&&<div className={'notice '+notice.kind} role="status">{notice.text}</div>}<section className="card app-list"><div className="list-controls"><div className="search-input"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar empresa ou vaga" aria-label="Buscar candidatura"/></div><select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Filtrar status">{['Todas',...statuses].map(s=><option key={s}>{s}</option>)}</select></div><div className="app-header"><span>Oportunidade</span><span>Status</span><span>Data</span><span>Ações</span></div>{filtered.length===0?<div className="empty-state"><div className="empty-icon"><BriefcaseBusiness size={28}/></div><h3>{applications.length?'Nenhum resultado':'Sua jornada começa aqui'}</h3><p>{applications.length?'Experimente outro filtro ou busca.':'Adicione uma vaga que encontrou ou para a qual se candidatou.'}</p>{!applications.length&&<Button icon={Plus} onClick={()=>setModal(emptyApplication())}>Adicionar candidatura</Button>}</div>:filtered.map(a=><div className="app-row" key={a.id}><div className="job-main"><div className="company-icon"><BriefcaseBusiness size={19}/></div><div><strong>{a.role}</strong><p>{a.company}</p>{a.notes&&<small className="notes-preview">{a.notes}</small>}</div></div><div className="app-status"><select aria-label={'Status de '+a.role} className={'status-select '+statusClass[a.status]} value={a.status} onChange={e=>onStatus(a,e.target.value)}>{statuses.map(s=><option key={s}>{s}</option>)}</select></div><div className="app-date">{formatDate(a.applied_on)}</div><div className="row-actions">{safeUrl(a.url)&&<a className="icon-button" href={safeUrl(a.url)} target="_blank" rel="noopener noreferrer" aria-label="Abrir vaga"><ExternalLink size={17}/></a>}<button className="icon-button" onClick={()=>setModal(a)} aria-label="Editar candidatura"><Pencil size={17}/></button><button className="icon-button danger" onClick={()=>onDelete(a)} aria-label="Excluir candidatura"><Trash2 size={17}/></button></div></div>)}</section></div>;
}
function Dashboard({resume,applications,navigate,username}) {
  const filled=['name','headline','email','phone','summary','education','skills'].filter(key=>resume[key]?.trim()).length;
  const progress=Math.round(filled/7*100);
  const interviews=applications.filter(x=>x.status==='Entrevista').length;
  const active=applications.filter(x=>!['Encerrada','Salva'].includes(x.status)).length;
  return <div className="page dashboard"><div className="page-heading"><div><div className="eyebrow">Visão geral</div><h1>Olá, {username||'seja bem-vindo'}!</h1><p>Vamos preparar você para sua próxima oportunidade.</p></div><div className="date-label"><CalendarDays size={17}/>{new Date().toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'})}</div></div>
  <section className="welcome-banner"><div className="banner-content"><h2>Seu futuro começa com um bom currículo.</h2><p>Preencha suas informações, organize sua trajetória e tenha um currículo pronto para compartilhar.</p><Button kind="light" icon={ArrowRight} onClick={()=>navigate('resume')}>{progress?'Continuar meu currículo':'Criar meu currículo'}</Button></div><div className="banner-art" aria-hidden="true"><div className="banner-doc"><div className="banner-doc-head"><div/><span/></div><i/><i/><i/><b/><i/><i/><div className="doc-check"><Check size={24}/></div></div></div></section>
  <div className="stats-grid"><section className="card stat"><div className="stat-top"><div className="tool-icon purple"><FileText size={21}/></div><span>Preparação</span></div><strong>{progress}%</strong><p>Currículo preenchido</p><div className="progress-track"><span style={{width:progress+'%'}}/></div></section><section className="card stat"><div className="stat-top"><div className="tool-icon blue"><BriefcaseBusiness size={21}/></div><span>Em andamento</span></div><strong>{active}</strong><p>Candidaturas ativas</p></section><section className="card stat"><div className="stat-top"><div className="tool-icon green"><CalendarDays size={21}/></div><span>Processos seletivos</span></div><strong>{interviews}</strong><p>Entrevistas</p></section></div>
  <div className="section-title"><h2>Suas ferramentas</h2></div><div className="tools-grid"><button className="card tool-card" onClick={()=>navigate('resume')}><div className="tool-icon purple"><FileText size={23}/></div><div><h3>Meu currículo</h3><p>Editar informações, visualizar e exportar seu currículo em PDF.</p></div><ArrowUpRight size={20}/></button><button className="card tool-card" onClick={()=>navigate('applications')}><div className="tool-icon blue"><ClipboardList size={23}/></div><div><h3>Minhas candidaturas</h3><p>Organize vagas, entrevistas e propostas em um só lugar.</p></div><ArrowUpRight size={20}/></button></div>
  <section className="card recent-card"><div className="recent-heading"><div><h2>Candidaturas recentes</h2><p>As oportunidades que você está acompanhando.</p></div><button className="text-button" onClick={()=>navigate('applications')}>Ver todas <ChevronRight size={16}/></button></div>{applications.length?applications.slice(0,3).map(a=><div className="recent-row" key={a.id}><div className="company-icon"><BriefcaseBusiness size={18}/></div><div className="recent-info"><strong>{a.role}</strong><p>{a.company}</p></div><span className={'status-badge '+statusClass[a.status]}>{a.status}</span></div>):<div className="empty-inline"><ClipboardList size={22}/><p>Você ainda não registrou nenhuma candidatura.</p><button className="text-button" onClick={()=>navigate('applications')}>Adicionar primeira vaga</button></div>}</section></div>;
}
export default function Workspace(){
  const [ready,setReady]=useState(false),[session,setSession]=useState(null),[demo,setDemo]=useState(false),[authMode,setAuthMode]=useState('login'),[recovery,setRecovery]=useState(false),[configAvailable,setConfigAvailable]=useState(true);
  const [page,setPage]=useState('dashboard'),[mobileNav,setMobileNav]=useState(false),[resume,setResume]=useState(blankResume),[applications,setApplications]=useState([]),[loading,setLoading]=useState(false),[saving,setSaving]=useState(false),[notice,setNotice]=useState(null),[modal,setModal]=useState(null),[modalError,setModalError]=useState('');
  const navigate=page=>{setPage(page);setNotice(null);setMobileNav(false);window.scrollTo({top:0,behavior:'instant'});};
  useEffect(()=>{
    const sb=getSupabase();
    if(!sb){setConfigAvailable(false);setReady(true);return;}
    let active=true;
    sb.auth.getSession().then(({data})=>{if(active){setSession(data.session);setReady(true);}}).catch(()=>{if(active)setReady(true);});
    const {data:{subscription}}=sb.auth.onAuthStateChange((event,newSession)=>{if(!active)return; setSession(newSession);if(event==='PASSWORD_RECOVERY')setRecovery(true);if(event==='SIGNED_OUT'){setRecovery(false);setResume(blankResume);setApplications([]);}});
    return ()=>{active=false;subscription.unsubscribe();};
  },[]);
  const uid=session?.user?.id;
  useEffect(()=>{
    if(demo){setResume({...blankResume,...readDemo('pv.demo.resume',demoResume)});setApplications(readDemo('pv.demo.applications',demoApps));setLoading(false);return;}
    if(!uid)return;
    let active=true;setLoading(true);setNotice(null);
    const sb=getSupabase();
    Promise.all([sb.from('resumes').select('content').eq('user_id',uid).maybeSingle(),sb.from('applications').select('id,company,role,status,applied_on,url,notes').eq('user_id',uid).order('created_at',{ascending:false})]).then(([r,a])=>{
      if(!active)return;
      if(r.error||a.error){setNotice({kind:'error',text:'Não foi possível carregar seus dados. Atualize a página para tentar novamente.'});setResume(blankResume);setApplications([]);}
      else{setResume({...blankResume,...(r.data?.content||{})});setApplications(a.data||[]);}
    }).catch(()=>{if(active)setNotice({kind:'error',text:'Falha ao carregar os dados. Atualize a página.'});}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[uid,demo]);
  const saveResume=async()=>{
    setSaving(true);setNotice(null);
    try{if(demo)storeDemo('pv.demo.resume',resume);else{const {error}=await getSupabase().from('resumes').upsert({user_id:uid,content:resume,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)throw error;}
      setNotice({kind:'success',text:'Currículo salvo com sucesso.'});
    }catch{setNotice({kind:'error',text:'Não foi possível salvar o currículo. Tente novamente.'});}finally{setSaving(false);}
  };
  const saveApplication=async form=>{
    const data={company:form.company.trim(),role:form.role.trim(),status:form.status,applied_on:form.applied_on,url:form.url.trim(),notes:form.notes.trim()};
    if(!data.company||!data.role||!data.applied_on){setModalError('Preencha empresa, cargo e data.');return;}
    if(data.url&&!safeUrl(data.url)){setModalError('Informe um link HTTP ou HTTPS válido.');return;}
    setSaving(true);setModalError('');
    try{let saved;
      if(demo){saved={...data,id:form.id||crypto.randomUUID()};}
      else{const sb=getSupabase();const result=form.id?await sb.from('applications').update(data).eq('id',form.id).eq('user_id',uid).select('id,company,role,status,applied_on,url,notes').single():await sb.from('applications').insert({...data,user_id:uid}).select('id,company,role,status,applied_on,url,notes').single();if(result.error)throw result.error;saved=result.data;}
      const updated=form.id?applications.map(a=>a.id===form.id?saved:a):[saved,...applications];
      setApplications(updated);if(demo)storeDemo('pv.demo.applications',updated);setModal(null);setNotice({kind:'success',text:'Candidatura salva.'});
    }catch{setModalError('Não foi possível salvar. Tente novamente.');}finally{setSaving(false);}
  };
  const setApplicationStatus=async(a,status)=>{
    setNotice(null);
    try{if(!demo){const {error}=await getSupabase().from('applications').update({status}).eq('id',a.id).eq('user_id',uid);if(error)throw error;}
      setApplications(prev=>{const updated=prev.map(x=>x.id===a.id?{...x,status}:x);if(demo)storeDemo('pv.demo.applications',updated);return updated;});
    }catch{setNotice({kind:'error',text:'Não foi possível atualizar o status.'});}
  };
  const deleteApplication=async a=>{
    if(!window.confirm('Excluir esta candidatura?'))return;
    try{if(!demo){const {error}=await getSupabase().from('applications').delete().eq('id',a.id).eq('user_id',uid);if(error)throw error;}
      setApplications(prev=>{const updated=prev.filter(x=>x.id!==a.id);if(demo)storeDemo('pv.demo.applications',updated);return updated;});setNotice({kind:'success',text:'Candidatura removida.'});
    }catch{setNotice({kind:'error',text:'Não foi possível remover a candidatura.'});}
  };
  const signOut=async()=>{if(demo){setDemo(false);setResume(blankResume);setApplications([]);}else{const {error}=await getSupabase().auth.signOut();if(error){setNotice({kind:'error',text:'Não foi possível sair. Tente novamente.'});return;}}setPage('dashboard');setAuthMode('login');setNotice(null);};
  const username=demo?'Mariana':(session?.user?.user_metadata?.full_name||session?.user?.email||'').split(/\s|@/)[0];
  const nav=[['dashboard','Visão geral',LayoutDashboard],['resume','Meu currículo',FileText],['applications','Candidaturas',ClipboardList]];
  if(!ready)return <div className="loading-screen"><Logo/><Loader2 className="spin" size={26}/><span>Carregando seu espaço…</span></div>;
  if(!demo&&(!session||recovery))return <AuthScreen authMode={authMode} setAuthMode={setAuthMode} onDemo={()=>{setDemo(true);setPage('dashboard');}} onAuth={(next,done)=>{if(next)setSession(next);if(done)setRecovery(false);}} configAvailable={configAvailable} recovery={recovery}/>;
  return <div className="workspace">{mobileNav&&<button className="mobile-overlay" aria-label="Fechar menu" onClick={()=>setMobileNav(false)}/>}<aside className={'sidebar '+(mobileNav?'open':'')}><Logo/><div className="nav-caption">Meu espaço</div><nav>{nav.map(([key,name,Icon])=><button key={key} className={'nav-item '+(page===key?'active':'')} onClick={()=>navigate(key)} aria-current={page===key?'page':undefined}><Icon size={20}/><span>{name}</span>{page===key&&<span className="nav-indicator"/>}</button>)}</nav><div className="sidebar-bottom"><div className="sidebar-account"><div className="avatar">{username?.[0]?.toUpperCase()||'P'}</div><div><strong>{username||'Candidato'}</strong><small>{demo?'Conta de demonstração':'Minha conta'}</small></div></div><button className="nav-item exit" onClick={signOut}><LogOut size={19}/>{demo?'Sair da demonstração':'Sair da conta'}</button></div></aside><div className="main-area"><header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" aria-label="Abrir menu" onClick={()=>setMobileNav(true)}><Menu size={24}/></button><Logo compact/><span className="topbar-section">{nav.find(x=>x[0]===page)?.[1]}</span></div><div className="topbar-right">{demo&&<span className="demo-label"><span/> Modo demonstração</span>}<div className="avatar small">{username?.[0]?.toUpperCase()||'P'}</div></div></header>{demo&&<div className="demo-strip"><Eye size={16}/> Você está explorando dados fictícios. As alterações ficam neste navegador. <button className="text-button" onClick={async()=>{await signOut();setAuthMode('signup');}}>Criar minha conta <ArrowRight size={15}/></button></div>}{loading?<div className="loading-content"><Loader2 className="spin" size={28}/> Carregando seus dados…</div>:<>{page==='dashboard'&&<>{notice&&<div className={'notice '+notice.kind+' page-notice'}>{notice.text}</div>}<Dashboard resume={resume} applications={applications} navigate={navigate} username={username}/></>}{page==='resume'&&<ResumeEditor resume={resume} setResume={setResume} onSave={saveResume} busy={saving} saveNote={notice} demo={demo}/ >}{page==='applications'&&<Applications applications={applications} setModal={value=>{setModalError('');setModal(value);}} onDelete={deleteApplication} onStatus={setApplicationStatus} notice={notice}/>}</>}</div>{modal&&<ApplicationModal key={modal.id||'new'} draft={modal} onClose={()=>{setModal(null);setModalError('');}} onSave={saveApplication} busy={saving} error={modalError}/>}</div>;
}
