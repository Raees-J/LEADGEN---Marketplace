import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';
import { SparklesIcon, ArrowRightIcon, UserIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

export default function Register() {
  const { register: registerUser } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  const { register, handleSubmit, formState: { errors } } = useForm<any>();

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await registerUser(data);
      toast.success('System initialized. Welcome to the grid.', {
         style: { background: '#1e293b', color: '#fff', border: '1px solid #334155' }
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Initialization failed', {
         style: { background: '#450a0a', color: '#f87171', border: '1px solid #7f1d1d' }
      });
    } finally {
      setLoading(false);
    }
  };

  const InputField: React.FC<{ label: string, name: string, type?: string, icon: any, req: string, ph: string }> = ({ label, name, type = 'text', icon: Icon, req, ph }) => (
    <div className="mb-5">
      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 ml-1">{label}</label>
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Icon className="h-4 w-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
        </div>
        <input
          type={type}
          {...register(name, { required: req })}
          className="block w-full pl-10 bg-slate-900/50 border border-slate-700/50 rounded-xl py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all shadow-inner"
          placeholder={ph}
        />
      </div>
      {errors[name] && <p className="mt-1 text-xs text-red-400 ml-1 flex items-center gap-1">• {errors[name]?.message as string}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans selection:bg-purple-500/30">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent shadow-[0_0_20px_rgba(34,211,238,0.3)]"></div>
      <div className="absolute bottom-[-20%] left-[-20%] w-[50%] h-[50%] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute top-[-20%] right-[-20%] w-[50%] h-[50%] bg-cyan-600/10 blur-[150px] rounded-full pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 transition-all duration-700 animate-in fade-in slide-in-from-bottom-5">
        <div className="flex justify-center mb-6">
            <Link href="/" className="inline-flex items-center gap-2 group">
               <div className="p-2 border border-cyan-500/30 rounded-lg shadow-[0_0_15px_rgba(34,211,238,0.15)] group-hover:scale-110 transition-transform">
                  <SparklesIcon className="h-6 w-6 text-cyan-400" />
               </div>
               <span className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
                 Join the Grid
               </span>
            </Link>
        </div>
      </div>

      <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-xl relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 fill-mode-both">
        <div className="backdrop-blur-xl bg-slate-900/60 py-8 px-6 sm:rounded-2xl sm:px-10 border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none"></div>
          
          <form className="space-y-2 relative z-10" onSubmit={handleSubmit(onSubmit)}>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
              <InputField label="First Designator" name="firstName" icon={UserIcon} req="First name required" ph="John" />
              <InputField label="Last Designator" name="lastName" icon={UserIcon} req="Last name required" ph="Doe" />
            </div>
            
            <InputField label="Network Identity" name="email" type="email" icon={UserIcon} req="Email required" ph="agent@digilead.io" />
            <InputField label="Security Hash" name="password" type="password" icon={ShieldCheckIcon} req="Password required" ph="••••••••" />

            <div className="mb-6 pt-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3 ml-1">Access Level (Role)</label>
              <div className="grid grid-cols-2 gap-4">
                <label className={`relative p-4 rounded-xl cursor-pointer transition-all border group bg-slate-950/50 hover:bg-slate-800 focus-within:ring-2 focus-within:ring-cyan-500`}>
                  <input type="radio" value="BUYER" {...register('role', { required: 'Role selection required' })} className="sr-only" />
                  <div className="flex flex-col items-center">
                    <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 mb-1 group-hover:text-cyan-300">BUYER</span>
                    <span className="text-[10px] text-slate-500 text-center">Acquire premium leads instantly</span>
                  </div>
                  <div className="absolute inset-0 rounded-xl border border-transparent group-focus-within:border-cyan-500/50"></div>
                </label>
                
                <label className={`relative p-4 rounded-xl cursor-pointer transition-all border group bg-slate-950/50 hover:bg-slate-800 focus-within:ring-2 focus-within:ring-purple-500`}>
                  <input type="radio" value="AGENT" {...register('role', { required: 'Role selection required' })} className="sr-only" />
                  <div className="flex flex-col items-center">
                    <span className="text-xs font-bold uppercase tracking-widest text-purple-400 mb-1 group-hover:text-purple-300">AGENT</span>
                    <span className="text-[10px] text-slate-500 text-center">Generate & monetize your leads</span>
                  </div>
                  <div className="absolute inset-0 rounded-xl border border-transparent group-focus-within:border-purple-500/50"></div>
                </label>
              </div>
              {errors.role && <p className="mt-2 text-xs text-red-400 ml-1 flex items-center gap-1">• {errors.role.message as string}</p>}
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 rounded-xl text-xs font-black uppercase tracking-widest text-white tracking-widest bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-500 transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] group relative overflow-hidden disabled:opacity-50"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                {loading ? (
                   <span className="flex items-center gap-2 relative z-10"><span className="animate-spin h-3 w-3 border-2 border-white/20 border-t-white rounded-full"></span> Processing</span>
                ) : (
                   <span className="flex items-center gap-2 relative z-10">Initialize Connection <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" /></span>
                )}
              </button>
            </div>
            
            <p className="mt-6 text-center text-xs text-slate-500">
              Already initialized?{' '}
              <Link href="/login" className="font-bold text-cyan-400 hover:text-purple-400 transition-colors uppercase tracking-wider">
                Authenticate here
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
