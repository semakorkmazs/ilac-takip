import React, { useState } from 'react';
import { LogIn, UserPlus } from 'lucide-react';

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Lütfen tüm alanları doldurun.');
      return;
    }

    // Load users from localStorage
    const usersStr = localStorage.getItem('app_users');
    const users = usersStr ? JSON.parse(usersStr) : [];

    if (isLogin) {
      // Login Logic
      const user = users.find(u => u.email === email && u.password === password);
      if (user) {
        onLogin(email);
      } else {
        setError('E-posta veya şifre hatalı!');
      }
    } else {
      // Register Logic
      if (password !== confirmPassword) {
        setError('Şifreler eşleşmiyor!');
        return;
      }
      
      const userExists = users.some(u => u.email === email);
      if (userExists) {
        setError('Bu e-posta adresi zaten kayıtlı!');
        return;
      }

      const newUser = { email, password };
      users.push(newUser);
      localStorage.setItem('app_users', JSON.stringify(users));
      
      alert('Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
      setIsLogin(true); // Switch to login view
      setPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4 animate-slide-up">
      <div className="glass-panel w-full max-w-md">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold header-title">
            {isLogin ? 'Hoş Geldiniz' : 'Kayıt Ol'}
          </h2>
          <p className="text-sm text-gray-400 mt-2">
            {isLogin ? 'Hesabınıza giriş yapın' : 'Yeni bir hesap oluşturun'}
          </p>
        </div>

        {error && (
          <div className="bg-danger/20 border border-danger text-danger text-sm rounded-lg p-3 mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">E-Posta</label>
            <input 
              type="email" 
              className="form-control" 
              placeholder="ornek@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Şifre</label>
            <input 
              type="password" 
              className="form-control" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Şifre (Tekrar)</label>
              <input 
                type="password" 
                className="form-control" 
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary w-full mt-2">
            {isLogin ? (
              <><LogIn size={18} /> Giriş Yap</>
            ) : (
              <><UserPlus size={18} /> Kayıt Ol</>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          {isLogin ? 'Hesabınız yok mu? ' : 'Zaten hesabınız var mı? '}
          <button 
            type="button"
            className="text-primary hover:underline font-semibold"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setPassword('');
              setConfirmPassword('');
            }}
          >
            {isLogin ? 'Kayıt Olun' : 'Giriş Yapın'}
          </button>
        </div>
      </div>
    </div>
  );
}
