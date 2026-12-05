import type { Metadata } from 'next';
import './globals.css';
import './pages.css';
export const metadata: Metadata = {
  title: {
    default: 'Gabriela Isabell | Content Creator',
    template: '%s | Gabriela Isabell',
  },
  description:
    'Explore short films, product campaigns and creator partnerships by Bali-based content creator Gabriela Isabell.',
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body id="top" cz-shortcut-listen="true">
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
