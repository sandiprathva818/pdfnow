import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import ToolsGrid from '@/components/ToolsGrid';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="main">
        <HeroSection />
        <ToolsGrid />
      </main>
      <Footer />
    </div>
  );
}