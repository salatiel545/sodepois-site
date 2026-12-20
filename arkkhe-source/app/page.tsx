import Header from '../components/Header';
import Hero from '../components/Hero';
import { Footer, Sections } from '../components/Sections';
import HandLayer from '../components/HandLayer';

const asset = (name: string) => `/sodepois-site/arkkhe/${name}`;

export default function HomePage() {
  return (
    <>
      <HandLayer videoSrc={asset('fundo.mp4')} poster={asset('fundo-poster.jpg')} />
      <Header />
      <main className="relative z-0">
        <div id="home">
          <Hero />
        </div>
        <Sections pixQrSrc={asset('pix-qr.png')} />
      </main>
      <Footer />
    </>
  );
}
