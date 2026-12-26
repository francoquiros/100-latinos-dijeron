import { Link } from 'react-router-dom';
import styles from './Brand.module.css';
export function Mark() {
  return <svg viewBox="0 0 48 48" aria-hidden="true" className={`mark ${styles.mark}`} fill="none">
    <path d="M24 3 28 15 40 10 34 22 45 26 32 30 36 42 24 35 12 42 16 30 3 26 14 22 8 10 20 15Z" fill="currentColor"/>
    <path d="m24 12 2.5 9 9-3-6 7 6 7-9-3L24 38l-2.5-9-9 3 6-7-6-7 9 3Z" fill="var(--theme-primary, #102d24)"/>
  </svg>;
}
export function Header({section}: {section:string}) {
  return <header className="topbar"><Link to="/" className="brand"><Mark/><span>100 LATINOS <b>DIJERON</b></span></Link>
    <span className="sectionTag">{section}</span></header>;
}
export function Connection({connected}: {connected:boolean}) {
  return <span className={'connection '+(connected?'online':'offline')}><i/>{connected?'Conectado':'Sin conexión'}</span>;
}
