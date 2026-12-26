import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { GameProvider, useGame } from './context/GameContext.js';
import Setup from './pages/Setup.js';
import Admin from './pages/Admin.js';
import Display from './pages/Display.js';
function Home() {
  const {admin,connected} = useGame();
  if (!connected || !admin) return <div className="loading">Conectando al juego…</div>;
  return <Navigate replace to={admin.game && !admin.paused ? '/admin' : '/setup'}/>;
}
export default function App() {
  const location = useLocation();
  const role = location.pathname === '/display' ? 'display' : 'admin';
  return <GameProvider key={role} role={role}><Routes>
    <Route path="/" element={<Home/>}/><Route path="/setup" element={<Setup/>}/>
    <Route path="/admin" element={<Admin/>}/><Route path="/display" element={<Display/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></GameProvider>;
}
