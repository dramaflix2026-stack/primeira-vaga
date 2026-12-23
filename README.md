# Primeira Vaga

Assistente de empregabilidade com três ferramentas: analisador de vagas, currículo com IA e otimizador de LinkedIn. O editor de currículo permite revisão, salvamento e impressão em PDF.

## Desenvolvimento
Copie `.env.example` para `.env.local`, preencha a URL e a chave publicável Supabase e execute `npm ci` e `npm run dev`.

A configuração server-side `OPENAI_API_KEY` (opcional) habilita a geração real de sugestões. `OPENAI_MODEL` pode substituir o modelo padrão. `SUPABASE_SECRET_KEY` é usado exclusivamente no servidor para reservar a cota antes de uma chamada de IA. Nunca versionar credenciais ou usar o prefixo NEXT_PUBLIC_ para segredos.

## Dados e segurança

- A comparação de vaga é uma análise textual local, não uma previsão de contratação.
- O modo demonstração usa dados fictícios locais e resultados de IA explicitamente identificados como exemplos fixos.
- Gerações reais exigem autenticação e consentimento do usuário. A cota inicial é 5 solicitações por usuário e 50 globais por dia UTC.
- O editor mantém os dados reais do currículo no Supabase com RLS. A tabela legada de candidaturas é preservada, mas não é exibida.
- A confirmação de cadastro e a recuperação de senha dependem da URL Configuration e do e-mail do Supabase.

## Railway
`npm ci`, `npm run build`, `npm start`.
