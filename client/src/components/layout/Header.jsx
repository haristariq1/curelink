import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext.jsx';
import { joinClasses } from '../../utils/text.js';
import { Button } from '../ui/Button.jsx';
import { Logo } from './Logo.jsx';
import { linksFor } from './navigation.js';

const linkClasses = ({ isActive }) =>
  joinClasses(
    'rounded-lg px-3 py-2 text-sm font-medium',
    isActive ? 'bg-brand-soft text-brand' : 'text-muted hover:text-ink',
  );

export function Header() {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-3">
        <Logo />
        <Button variant="secondary" className="md:hidden" aria-expanded={isMenuOpen} aria-controls="main-menu"
          onClick={() => setIsMenuOpen(!isMenuOpen)}>
          Menu
        </Button>
        <nav id="main-menu" aria-label="Main" onClick={() => setIsMenuOpen(false)}
          className={joinClasses(
            'w-full flex-col gap-1 pt-3 md:flex md:w-auto md:grow md:flex-row md:items-center md:pt-0',
            isMenuOpen ? 'flex' : 'hidden',
          )}>
          {linksFor(user).map(({ to, label }) => (
            <NavLink key={to} to={to} className={linkClasses}>{label}</NavLink>
          ))}
          <div className="flex flex-col gap-1 md:ml-auto md:flex-row md:items-center">
            {user ? (
              <>
                <NavLink to="/profile" className={linkClasses}>{user.name}</NavLink>
                <Button variant="quiet" className="justify-start! px-3!" onClick={handleLogout}>Log out</Button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClasses}>Log in</NavLink>
                <Button to="/register">Create account</Button>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
