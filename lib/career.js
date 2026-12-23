const stop=new Set('a o os as de da do das dos e em para por com sem uma um umas uns que se no na nos nas ao aos pelo pela pelos pelas sobre entre ou mais como seu sua seus suas este esta isto esse essa sera ser ter tem vaga vagas cargo empresa trabalho atividades requisitos requisito desejavel desejaveis obrigatorio obrigatorios experiencia experiencias conhecimento conhecimentos habilidade habilidades profissional profissionais candidato candidata procurar buscamos buscados somos nosso nossa equipe responsabilidades responsabilidade beneficios beneficios oferecemos oferecido horario local salario atuar atuar necessario necessaria realizar trabalhar possuir completo completa superior medio ensino anos ano meses mes bom boa boas bons capacidade perfil area areas oportunidade oportunidades analise analisar capacidade diferencial diferencial obrigatoriedade desejamos desejado deseja atuacao funcao jornada presencial remoto hibrido das duas primeira primeiro partir etc ideal candidato candidatas nivel nivel intermediario basico avancado desenvolvimento necessario conforme processos processo rotina rotinas foco foco apoio auxiliar assistente'.split(' '));
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const tokens=s=>normalize(s).match(/[a-z][a-z0-9+#.-]*/g)||[];
export function professionalText(resume){
  return [['Objetivo',resume.headline],['Resumo',resume.summary],['Experiência',resume.experience],['Formação',resume.education],['Habilidades',resume.skills],['Idiomas',resume.languages]].filter(([,value])=>typeof value==='string'&&value.trim()).map(([label,value])=>label+': '+value).join('\n');
}
export function compareKeywords(job,profile){
  const original=new Map();
  for(const word of job.match(/[\p{L}][\p{L}0-9+#.-]*/gu)||[]){
    const key=normalize(word).replace(/[.-]+$/,'');
    if(key.length>=3&&!stop.has(key)&&!original.has(key))original.set(key,word.replace(/[.-]+$/,''));
  }
  const candidate=new Set(tokens(profile).map(s=>s.replace(/[.-]+$/,'')));
  const terms=[...original].slice(0,45);
  const matched=terms.filter(([key])=>candidate.has(key)).map(([,v])=>v);
  const missing=terms.filter(([key])=>!candidate.has(key)).map(([,v])=>v);
  return {matched,missing,total:terms.length};
}
