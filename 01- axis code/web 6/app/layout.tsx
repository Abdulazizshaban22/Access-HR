import ThemeToggle from './components/ThemeToggle';
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{fontFamily:'sans-serif', padding:16}}><header style={{display:'flex',gap:'8px',justifyContent:'flex-end',padding:'8px'}}><ThemeToggle/></header>{children}</body>
    </html>
  );
}
