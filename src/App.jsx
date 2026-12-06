import { Routes, Route, Navigate } from 'react-router-dom';
import Footer from './components/Footer.jsx';
import { seenIntro } from './lib/intro.js';
import Onboarding from './pages/Onboarding.jsx';
import Main from './pages/Main.jsx';
import Archive from './pages/Archive.jsx';
import ArchiveDetail from './pages/ArchiveDetail.jsx';
import About from './pages/About.jsx';
import Loop from './pages/Loop.jsx';
import Shop from './pages/Shop.jsx';
import ShopDetail from './pages/ShopDetail.jsx';

// First visit in a tab: / sends you to the onboarding first (src/lib/intro.js)
function Home() {
  return seenIntro() ? <Main /> : <Navigate to="/onboarding" replace />;
}

export default function App() {
  return (
    <>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/about" element={<About />} />
      <Route path="/archive" element={<Archive />} />
      <Route path="/archive/:id" element={<ArchiveDetail />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/loop" element={<Loop />} />
      <Route path="/shop/:no" element={<ShopDetail />} />
    </Routes>
    <Footer />
    </>
  );
}
