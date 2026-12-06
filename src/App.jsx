import { Routes, Route } from 'react-router-dom';
import Footer from './components/Footer.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Main from './pages/Main.jsx';
import Archive from './pages/Archive.jsx';
import ArchiveDetail from './pages/ArchiveDetail.jsx';
import About from './pages/About.jsx';
import Loop from './pages/Loop.jsx';
import Shop from './pages/Shop.jsx';
import ShopDetail from './pages/ShopDetail.jsx';

export default function App() {
  return (
    <>
    <Routes>
      <Route path="/" element={<Main />} />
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
