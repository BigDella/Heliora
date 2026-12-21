import './globals.css';
import { headers } from 'next/headers';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Providers } from '@/context/Providers';
import { FRAME_BUSTING_SCRIPT } from '@/lib/frameBusting';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headerList = await headers();
  const nonce = headerList.get('x-nonce') || undefined;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {nonce && <meta name="csp-nonce" content={nonce} />}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: FRAME_BUSTING_SCRIPT }} />
      </head>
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
