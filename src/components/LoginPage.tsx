import React, { useState } from 'react';
import { useAuth } from '../store/AuthContext';
import { LockIcon, EyeIcon, EyeOffIcon } from './Icons';
import toast from 'react-hot-toast';

type Props = { onSuccess: () => void };

const LoginPage: React.FC<Props> = ({ onSuccess }) => {
  const { login } = useAuth();
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      if (login(user, pass)) {
        toast.success('Acesso concedido');
        onSuccess();
      } else {
        toast.error('Credenciais invalidas');
      }
      setLoading(false);
    }, 500);
  };

  const inputCls = "w-full px-3 py-2.5 bg-neutral-800 border border-neutral-700 rounded-lg text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-amber-600 transition-colors";

  return (
    <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-xl bg-amber-600 flex items-center justify-center mx-auto mb-3">
            <LockIcon size={28} className="text-white" />
          </div>
          <h1 className="text-white text-xl font-bold">Painel Administrativo</h1>
          <p className="text-neutral-500 text-sm">Acesso restrito</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-neutral-900 rounded-xl p-5 border border-neutral-800 space-y-4">
          <div>
            <label className="block text-neutral-400 text-sm mb-1">Usuario</label>
            <input type="text" value={user} onChange={e => setUser(e.target.value)} className={inputCls} autoComplete="off" />
          </div>
          <div>
            <label className="block text-neutral-400 text-sm mb-1">Senha</label>
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} value={pass} onChange={e => setPass(e.target.value)} className={inputCls + ' pr-10'} autoComplete="off" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300">
                {showPass ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Entrar'}
          </button>
        </form>
        
        <a href="#" className="block text-center mt-4 text-neutral-600 hover:text-neutral-400 text-sm">Voltar para a loja</a>
      </div>
    </div>
  );
};

export default LoginPage;
