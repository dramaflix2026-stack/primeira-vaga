'use client';
import { useState, useEffect } from 'react';
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, CheckCircle2, ClipboardList, Download, FileText, LayoutDashboard, LogOut, Plus, Sparkles, UserRound, Mail, LockKeyhole, Menu, X, CircleHelp, CalendarDays, Pencil, Trash2, ExternalLink, ChevronRight, Eye, EyeOff, MapPin, Check, Target, Clock3, Loader2, Search, PanelLeftClose } from 'lucide-react';
import { getSupabase } from '../lib/supabase';
import { VacancyAnalyzer, ResumeAI, LinkedInOptimizer } from './CareerTools';
import { ScanSearch, ContactRound } from 'lucide-react';

const blankResume = { name: '', headline: '', email: '', phone: '', city: '', linkedin: '', summary: '', education: '', experience: '', skills: '', languages: '' };
const demoResume = { name: 'Mariana Silva', headline: 'Assistente administrativa', email: 'mariana@example.com', phone: '(11) 99999-0000', city: 'São Paulo, SP', linkedin: '', summary: 'Profissional organizada, comunicativa e comprometida, em busca de uma oportunidade para desenvolver minhas habilidades administrativas e contribuir com a equipe.', education: 'Ensino Médio completo — 2025', experience: 'Organização de documentos e atendimento ao público em projeto voluntário.', skills: 'Pacote Office, Comunicação, Organização, Atendimento', languages: 'Português — nativo' };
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
  <section className="entry-right"><div className="entry-visual"><div className="visual-copy"><h2>Oportunidades começam com preparo.</h2><p>Analise vagas, personalize seu currículo e aprimore seu perfil profissional.</p></div><div className="mock-folio"><div className="mock-top"><div className="mock-icon"><FileText size={22}/></div><div><strong>Meu currículo</strong><small>Pronto para sua próxima vaga</small></div><span className="mock-check"><Check size={18}/></span></div><div className="mock-paper"><h3>Mariana Silva</h3><p>Assistente administrativa</p><div className="mock-rule"/><div className="mock-lines"><span/><span/><span/></div><div className="mock-subtitle">Formação e competências</div><div className="mock-lines short"><span/><span/></div></div><div className="mock-meta"><span><CheckCircle2 size={15}/> Informações organizadas</span><span>PDF</span></div></div><div className="mock-opportunity"><div className="mock-icon green"><BriefcaseBusiness size={22}/></div><div><strong>Analisador de vagas</strong><small>Compare requisitos e competências</small></div><ChevronRight size={18}/></div></div></section></main>;
}
function ResumeEditor({resume,setResume,onSave,busy,saveNote,demo,vacancy}) {
  const [tab,setTab]=useState('edit'),[mode,setMode]=useState('ai');
  const applyDraft=draft=>{const keys=['headline','summary','experience','education','skills','languages'];setResume(prev=>{const next={...prev};for(const key of keys){if(typeof draft[key]==='string'&&draft[key].trim())next[key]=draft[key];}return next;});setMode('edit');setTab('edit');};
  return <div className="page"><div className="page-heading"><div><div className="eyebrow">Sua preparação</div><h1>Currículo com IA</h1><p>Personalize sua apresentação e revise seu currículo antes de exportar.</p></div>{mode==='edit'&&<div className="heading-actions"><Button kind="secondary" icon={Download} onClick={()=>window.print()}>Baixar PDF</Button><Button icon={Check} onClick={onSave} disabled={busy}>{busy?'Salvando…':'Salvar currículo'}</Button></div>}</div>
  <div className="career-tabs" role="tablist" aria-label="Currículo"><button role="tab" aria-selected={mode==='ai'} className={mode==='ai'?'active':''} onClick={()=>setMode('ai')}><Sparkles size={17}/> Gerar com IA</button><button role="tab" aria-selected={mode==='edit'} className={mode==='edit'?'active':''} onClick={()=>setMode('edit')}><FileText size={17}/> Editar e exportar PDF</button></div>
  {mode==='ai'?<ResumeAI resume={resume} vacancy={vacancy} demo={demo} applyDraft={applyDraft}/>:<>{saveNote&&<div className={'notice '+saveNote.kind} role="status">{saveNote.text}</div>}
  <div className="editor-switch"><button className={tab==='edit'?'selected':''} onClick={()=>setTab('edit')}>Editar informações</button><button className={tab==='preview'?'selected':''} onClick={()=>setTab('preview')}>Pré-visualização</button></div>
  <div className={'resume-layout '+(tab==='preview'?'preview-selected':'edit-selected')}><section className="card resume-fields"><div className="section-heading"><UserRound size={20}/><div><h2>Informações pessoais</h2><p>Use apenas os dados de contato que deseja compartilhar.</p></div></div><div className="field-grid">{fields.map(([key,label,placeholder,type])=><InputField key={key} name={key} label={label} placeholder={placeholder} type={type} value={resume[key]} onChange={e=>setResume(r=>({...r,[key]:e.target.value}))} maxLength={key==='linkedin'?300:160}/>)}</div><div className="section-heading section-divider"><BriefcaseBusiness size={20}/><div><h2>Trajetória profissional</h2><p>Seja verdadeiro e destaque projetos, cursos e experiências relevantes.</p></div></div>{longFields.map(([key,label,placeholder])=><label className="field" key={key}><span>{label}</span><textarea value={resume[key]} maxLength={3000} rows={key==='summary'?4:3} placeholder={placeholder} onChange={e=>setResume(r=>({...r,[key]:e.target.value}))}/></label>)}
  <div className="form-bottom"><Button kind="primary" icon={Check} onClick={onSave} disabled={busy}>Salvar informações</Button><p className="muted tiny">{demo?'A demonstração salva apenas neste navegador.':'Seu currículo fica salvo na sua conta.'}</p></div></section><section className="preview-column"><div className="preview-toolbar"><span><Eye size={17}/> Pré-visualização</span><span className="neutral-badge">Modelo clássico</span></div><ResumePaper resume={resume}/><p className="muted tiny preview-tip">Para gerar um PDF, escolha “Salvar como PDF” na janela de impressão.</p></section></div></>}</div>;
}
function Dashboard({resume,navigate,username}) {
  const progress=Math.round(['name','headline','email','phone','summary','education','skills'].filter(key=>resume[key]?.trim()).length/7*100);
  const tools=[['analyzer','Analisador de vagas','Compare os requisitos da vaga com sua trajetória e encontre termos que merecem atenção.',ScanSearch,'blue','Analisar vaga'],['resume','Currículo com IA','Gere sugestões direcionadas, revise seu currículo e exporte em PDF.',Sparkles,'purple','Preparar currículo'],['linkedin','Otimizador de LinkedIn','Crie um título, um resumo e uma lista de competências alinhados à sua área.',ContactRound,'green','Otimizar perfil']];
  return <div className="page dashboard"><div className="page-heading"><div><div className="eyebrow">Visão geral</div><h1>Olá, {username||'seja bem-vindo'}!</h1><p>Prepare-se para a sua próxima oportunidade profissional.</p></div></div>
  <section className="welcome-banner"><div className="banner-content"><h2>Encontre a vaga. Prepare seu currículo. Destaque-se.</h2><p>Conheça os requisitos da oportunidade e apresente suas habilidades com clareza.</p><Button kind="light" icon={ArrowRight} onClick={()=>navigate('analyzer')}>Analisar uma vaga</Button></div><div className="banner-art" aria-hidden="true"><div className="banner-doc"><div className="banner-doc-head"><div/><span/></div><i/><i/><i/><b/><i/><i/><div className="doc-check"><Check size={24}/></div></div></div></section>
  <div className="section-title"><h2>Suas ferramentas</h2></div><div className="primary-tools-grid">{tools.map(([key,title,description,Icon,color,call])=><button className="card primary-tool" key={key} onClick={()=>navigate(key)}><div className="primary-tool-top"><div className={'tool-icon '+color}><Icon size={25}/></div><ArrowUpRight size={21}/></div><h3>{title}</h3><p>{description}</p><span className="primary-tool-link">{call}<ArrowRight size={16}/></span></button>)}</div>
  <section className="card preparation-card"><div className="tool-icon purple"><FileText size={23}/></div><div className="preparation-main"><h3>Seu currículo</h3><p>{progress}% das informações principais preenchidas</p><div className="progress-track"><span style={{width:progress+'%'}}/></div></div><Button kind="secondary" icon={ArrowRight} onClick={()=>navigate('resume')}>Continuar</Button></section></div>;
}
export default function Workspace(){
  const [ready,setReady]=useState(false),[session,setSession]=useState(null),[demo,setDemo]=useState(false),[authMode,setAuthMode]=useState('login'),[recovery,setRecovery]=useState(false),[configAvailable,setConfigAvailable]=useState(true);
  const [page,setPage]=useState('dashboard'),[mobileNav,setMobileNav]=useState(false),[resume,setResume]=useState(blankResume),[vacancy,setVacancy]=useState(''),[loading,setLoading]=useState(false),[saving,setSaving]=useState(false),[notice,setNotice]=useState(null);
  const navigate=page=>{setPage(page);setNotice(null);setMobileNav(false);window.scrollTo({top:0,behavior:'instant'});};
  useEffect(()=>{
    const sb=getSupabase();
    if(!sb){setConfigAvailable(false);setReady(true);return;}
    let active=true;
    sb.auth.getSession().then(({data})=>{if(active){setSession(data.session);setReady(true);}}).catch(()=>{if(active)setReady(true);});
    const {data:{subscription}}=sb.auth.onAuthStateChange((event,newSession)=>{if(!active)return; setSession(newSession);if(event==='PASSWORD_RECOVERY')setRecovery(true);if(event==='SIGNED_OUT'){setRecovery(false);setResume(blankResume);setVacancy('');}});
    return ()=>{active=false;subscription.unsubscribe();};
  },[]);
  const uid=session?.user?.id;
  useEffect(()=>{
    if(demo){setResume({...blankResume,...readDemo('pv.demo.resume',demoResume)});setLoading(false);return;}
    if(!uid)return;
    let active=true;setLoading(true);setNotice(null);
    const sb=getSupabase();
    sb.from('resumes').select('content').eq('user_id',uid).maybeSingle().then(r=>{
      if(!active)return;
      if(r.error){setNotice({kind:'error',text:'Não foi possível carregar seu currículo. Atualize a página para tentar novamente.'});setResume(blankResume);}
      else setResume({...blankResume,...(r.data?.content||{})});
    }).catch(()=>{if(active)setNotice({kind:'error',text:'Falha ao carregar os dados. Atualize a página.'});}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[uid,demo]);
  const saveResume=async()=>{
    setSaving(true);setNotice(null);
    try{if(demo)storeDemo('pv.demo.resume',resume);else{const {error}=await getSupabase().from('resumes').upsert({user_id:uid,content:resume,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)throw error;}
      setNotice({kind:'success',text:'Currículo salvo com sucesso.'});
    }catch{setNotice({kind:'error',text:'Não foi possível salvar o currículo. Tente novamente.'});}finally{setSaving(false);}
  };
  const signOut=async()=>{if(demo){setDemo(false);setResume(blankResume);setVacancy('');}else{const {error}=await getSupabase().auth.signOut();if(error){setNotice({kind:'error',text:'Não foi possível sair. Tente novamente.'});return;}}setPage('dashboard');setAuthMode('login');setNotice(null);};
  const username=demo?'Mariana':(session?.user?.user_metadata?.full_name||session?.user?.email||'').split(/\s|@/)[0];
  const nav=[['dashboard','Visão geral',LayoutDashboard],['analyzer','Analisador de vagas',ScanSearch],['resume','Currículo com IA',Sparkles],['linkedin','Otimizador de LinkedIn',ContactRound]];
  if(!ready)return <div className="loading-screen"><Logo/><Loader2 className="spin" size={26}/><span>Carregando seu espaço…</span></div>;
  if(!demo&&(!session||recovery))return <AuthScreen authMode={authMode} setAuthMode={setAuthMode} onDemo={()=>{setDemo(true);setPage('dashboard');}} onAuth={(next,done)=>{if(next)setSession(next);if(done)setRecovery(false);}} configAvailable={configAvailable} recovery={recovery}/>;
  return <div className="workspace">{mobileNav&&<button className="mobile-overlay" aria-label="Fechar menu" onClick={()=>setMobileNav(false)}/>}<aside className={'sidebar '+(mobileNav?'open':'')}><Logo/><div className="nav-caption">Meu espaço</div><nav>{nav.map(([key,name,Icon])=><button key={key} className={'nav-item '+(page===key?'active':'')} onClick={()=>navigate(key)} aria-current={page===key?'page':undefined}><Icon size={20}/><span>{name}</span>{page===key&&<span className="nav-indicator"/>}</button>)}</nav><div className="sidebar-bottom"><div className="sidebar-account"><div className="avatar">{username?.[0]?.toUpperCase()||'P'}</div><div><strong>{username||'Candidato'}</strong><small>{demo?'Conta de demonstração':'Minha conta'}</small></div></div><button className="nav-item exit" onClick={signOut}><LogOut size={19}/>{demo?'Sair da demonstração':'Sair da conta'}</button></div></aside><div className="main-area"><header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" aria-label="Abrir menu" onClick={()=>setMobileNav(true)}><Menu size={24}/></button><Logo compact/><span className="topbar-section">{nav.find(x=>x[0]===page)?.[1]}</span></div><div className="topbar-right">{demo&&<span className="demo-label"><span/> Modo demonstração</span>}<div className="avatar small">{username?.[0]?.toUpperCase()||'P'}</div></div></header>{demo&&<div className="demo-strip"><Eye size={16}/> Você está explorando dados fictícios. As alterações ficam neste navegador. <button className="text-button" onClick={async()=>{await signOut();setAuthMode('signup');}}>Criar minha conta <ArrowRight size={15}/></button></div>}{loading?<div className="loading-content"><Loader2 className="spin" size={28}/> Carregando seus dados…</div>:<>{page==='dashboard'&&<>{notice&&<div className={'notice '+notice.kind+' page-notice'}>{notice.text}</div>}<Dashboard resume={resume} navigate={navigate} username={username}/></>}{page==='resume'&&<ResumeEditor resume={resume} setResume={setResume} onSave={saveResume} busy={saving} saveNote={notice} demo={demo} vacancy={vacancy}/>}{page==='analyzer'&&<VacancyAnalyzer resume={resume} demo={demo} vacancy={vacancy} setVacancy={setVacancy} onCreateResume={()=>navigate('resume')}/>}{page==='linkedin'&&<LinkedInOptimizer resume={resume} demo={demo}/>}</>}</div></div>;
}
