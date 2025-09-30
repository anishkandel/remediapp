import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import LoginModal from './LoginModal.jsx';
import SignupModal from './SignupModal.jsx';

export default function Header(){
  const { currentUser, doLogout } = useApp();
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const loc = useLocation();

  return (
    <>
      <header className="bg-white bg-opacity-95 backdrop-blur-lg rounded-xl p-4 shadow-lg mb-6 sticky top-4 z-10 border border-gray-200">
        <nav className="flex items-center justify-between">
          
          {/* Logo and Mobile Menu */}
          <div className="flex items-center gap-4">
            <div className="text-2xl font-bold text-indigo-600">💊 ReMedi</div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-2">
              <Link 
                className={`px-3 py-2 rounded-lg ${loc.pathname==='/dashboard'?'bg-indigo-100 text-indigo-700':'text-gray-700 hover:bg-gray-100'}`} 
                to="/dashboard"
              >
                Dashboard
              </Link>
              <Link 
                className={`px-3 py-2 rounded-lg ${loc.pathname==='/interactions'?'bg-indigo-100 text-indigo-700':'text-gray-700 hover:bg-gray-100'}`} 
                to="/interactions"
              >
                Interactions
              </Link>
              <Link 
                className={`px-3 py-2 rounded-lg ${loc.pathname==='/profile'?'bg-indigo-100 text-indigo-700':'text-gray-700 hover:bg-gray-100'}`} 
                to="/profile"
              >
                Profile
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? '✕' : '☰'}
            </button>
          </div>

          {/* Desktop Right Side */}
          <div className="hidden md:flex items-center gap-3">
            {currentUser ? (
              <div className="flex items-center gap-3">
                <div className="text-gray-700">Hi, <strong>{currentUser.name||currentUser.email}</strong></div>
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  {(currentUser.name||currentUser.email||'?')[0].toUpperCase()}
                </div>
                <button 
                  onClick={doLogout} 
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold"
                >
                  Logout
                </button>
              </div>
            ):(
              <div className="flex gap-2">
                <button 
                  onClick={()=>setShowLogin(true)} 
                  className="border-2 border-indigo-500 text-indigo-600 hover:bg-indigo-500 hover:text-white px-4 py-2 rounded-lg font-semibold"
                >
                  Login
                </button>
                <button 
                  onClick={()=>setShowSignup(true)} 
                  className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Mobile Right Side */}
          {/* <div className="md:hidden flex items-center gap-2">
            {currentUser ? (
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                {(currentUser.name||currentUser.email||'?')[0].toUpperCase()}
              </div>
            ) : (
              <button 
                onClick={()=>setShowLogin(true)} 
                className="bg-indigo-500 text-white px-3 py-1.5 rounded-lg font-semibold text-sm"
              >
                Login
              </button>
            )}
          </div> */}
        </nav>

       {/* Mobile Menu */}
{isMenuOpen && (
  <div className="md:hidden mt-4 pt-4 border-t border-gray-200">
    <div className="flex flex-col gap-2">
      <Link 
        className={`px-3 py-2 rounded-lg ${loc.pathname==='/dashboard'?'bg-indigo-100 text-indigo-700':'text-gray-700 hover:bg-gray-100'}`} 
        to="/dashboard"
        onClick={() => setIsMenuOpen(false)}
      >
        Dashboard
      </Link>
      <Link 
        className={`px-3 py-2 rounded-lg ${loc.pathname==='/interactions'?'bg-indigo-100 text-indigo-700':'text-gray-700 hover:bg-gray-100'}`} 
        to="/interactions"
        onClick={() => setIsMenuOpen(false)}
      >
        Interactions
      </Link>
      <Link 
        className={`px-3 py-2 rounded-lg ${loc.pathname==='/profile'?'bg-indigo-100 text-indigo-700':'text-gray-700 hover:bg-gray-100'}`} 
        to="/profile"
        onClick={() => setIsMenuOpen(false)}
      >
        Profile
      </Link>
      
      {/* ADD LOGIN/SIGNUP BUTTONS FOR MOBILE */}
      {!currentUser && (
        <div className="flex flex-col gap-2 mt-2">
          <button 
            onClick={() => { setShowLogin(true); setIsMenuOpen(false); }}
            className="border-2 border-indigo-500 text-indigo-600 hover:bg-indigo-500 hover:text-white px-3 py-2 rounded-lg font-semibold text-sm"
          >
            Login
          </button>
          <button 
            onClick={() => { setShowSignup(true); setIsMenuOpen(false); }}
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-2 rounded-lg font-semibold text-sm"
          >
            Sign Up
          </button>
        </div>
      )}
      
      {currentUser && (
        <button 
          onClick={() => { doLogout(); setIsMenuOpen(false); }}
          className="bg-red-500 text-white px-3 py-2 rounded-lg font-semibold text-sm mt-2"
        >
          Logout
        </button>
      )}
    </div>
  </div>
)}
      </header>
      
      <LoginModal open={showLogin} onClose={()=>setShowLogin(false)} />
      <SignupModal open={showSignup} onClose={()=>setShowSignup(false)} />
    </>
  );
}