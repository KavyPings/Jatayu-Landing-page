import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Incidents from './components/Incidents.jsx';
import Pipeline from './components/Pipeline.jsx';
import Latency from './components/Latency.jsx';
import Economics from './components/Economics.jsx';
import StatusBoard from './components/StatusBoard.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Incidents />
        <Pipeline />
        <Latency />
        <Economics />
        <StatusBoard />
      </main>
      <Footer />
    </>
  );
}
