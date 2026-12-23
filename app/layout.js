import './globals.css';

export const metadata = { title: 'Primeira Vaga', description: 'Primeira Vaga' };

export default function RootLayout({ children }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
