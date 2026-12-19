import type { Metadata } from 'next';
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { AssistantDrawer } from '@/components/ai/AssistantDrawer';
import { PlatformTutorialOverlay } from '@/components/tutorial/PlatformTutorialOverlay';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });

export const metadata: Metadata = {
  title: 'FORGEXIN — The Interactive Universe of Mechanical Engineering',
  description:
    'Explore 20 mathematically driven 3D mechanical specimens, exploded assemblies, digital twins, interactive kinematic labs, and engineering lessons.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="flex min-h-screen flex-col bg-obsidian text-silver antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <CommandPalette />
        <AssistantDrawer />
        <PlatformTutorialOverlay />
      </body>
    </html>
  );
}
