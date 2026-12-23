# Primeira Vaga

MVP de assistente de empregabilidade. Login/cadastro com Supabase Auth, painel, editor de currículo com impressão em PDF e organização de candidaturas.

## Desenvolvimento local

1. Copie `.env.example` para `.env.local` e preencha apenas URL e chave publicável do projeto Supabase.
2. Execute `npm ci` e `npm run dev`.
3. Acesse http://localhost:3000.

## Produção

`npm ci`, `npm run build`, `npm start`.

Configure a URL do aplicativo em Auth > URL Configuration no Supabase, incluindo a origem de produção e as origens locais autorizadas. A confirmação de cadastro e redefinição de senha dependem da configuração de envio de e-mail do projeto.

O modo demonstração usa exclusivamente dados fictícios guardados no navegador. Dados reais são persistidos no Supabase por usuário, com RLS. Não exponha chaves secretas com o prefixo NEXT_PUBLIC_.

O projeto ainda não implementa IA, pagamentos ou geração automática de currículos por vaga.
