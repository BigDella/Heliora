import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Providers } from '@/context/Providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Providers><main id="main-content" tabIndex={-1}>{children}</main></Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
