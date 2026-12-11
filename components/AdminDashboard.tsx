
import React, { useState } from 'react';
import { 
  Users, Zap, ShieldCheck, Activity, Terminal, AlertCircle, 
  TrendingUp, TrendingDown, LayoutDashboard, DollarSign, Settings, 
  LogOut, UserCog, Plus, Trash2, Save, CreditCard, Lock, Smartphone, Palette, Globe, AlertTriangle
} from 'lucide-react';

interface AdminDashboardProps {
  onLogout: () => void;
  onChangeAccount: () => void;
}

interface Transaction {
  id: string;
  description: string;
  value: number;
  type: 'receita' | 'despesa';
  category: string;
  date: string;
}

interface AppSettings {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  checkoutUrl: string;
  primaryColor: string;
  appName: string;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout, onChangeAccount }) => {
  const [activeView, setActiveView] = useState<'dashboard' | 'financeiro' | 'configuracoes'>('dashboard');
  
  // Estado Financeiro Mockado
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: '1', description: 'Assinaturas Mensais - Plano Padrão', value: 12500, type: 'receita', category: 'Vendas', date: '2024-03-01' },
    { id: '2', description: 'Assinaturas Anuais - Plano Elite', value: 8400, type: 'receita', category: 'Vendas', date: '2024-03-05' },
    { id: '3', description: 'Servidores AWS', value: 3200, type: 'despesa', category: 'Infraestrutura', date: '2024-03-10' },
    { id: '4', description: 'API Gemini - Tokens', value: 1500, type: 'despesa', category: 'Tecnologia', date: '2024-03-12' },
    { id: '5', description: 'Marketing Digital', value: 4000, type: 'despesa', category: 'Marketing', date: '2024-03-15' },
    { id: '6', description: 'Equipe de Dev', value: 8000, type: 'despesa', category: 'Pessoal', date: '2024-03-20' },
  ]);

  // Estado de Configurações
  const [settings, setSettings] = useState<AppSettings>({
    maintenanceMode: false,
    maintenanceMessage: 'Estamos realizando uma atualização neural. Voltamos em breve.',
    checkoutUrl: 'https://checkout.aura-ai.com/subscribe',
    primaryColor: '#3b82f6',
    appName: 'AURA - Assisted Awareness'
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Estado para nova transação
  const [newTransaction, setNewTransaction] = useState<Partial<Transaction>>({
    type: 'receita',
    value: 0,
    description: '',
    category: ''
  });

  const handleSettingChange = (key: keyof AppSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
  };

  const saveSettings = () => {
    // Simulação de salvamento
    setTimeout(() => setHasUnsavedChanges(false), 500);
  };

  // Cálculos Financeiros e DRE
  const totalReceita = transactions.filter(t => t.type === 'receita').reduce((acc, curr) => acc + curr.value, 0);
  const totalDespesa = transactions.filter(t => t.type === 'despesa').reduce((acc, curr) => acc + curr.value, 0);
  const resultadoLiquido = totalReceita - totalDespesa;
  const margemLucro = totalReceita > 0 ? (resultadoLiquido / totalReceita) * 100 : 0;

  // Mock de Usuários
  const totalInscritos = 2840;
  const assinantesAtivos = 1420;
  const inadimplentes = 84;

  const handleAddTransaction = () => {
    if (!newTransaction.description || !newTransaction.value) return;
    const transaction: Transaction = {
      id: Date.now().toString(),
      description: newTransaction.description,
      value: Number(newTransaction.value),
      type: newTransaction.type as 'receita' | 'despesa',
      category: newTransaction.category || 'Geral',
      date: new Date().toISOString().split('T')[0]
    };
    setTransactions([...transactions, transaction]);
    setNewTransaction({ type: 'receita', value: 0, description: '', category: '' });
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const renderSidebar = () => (
    <div className="w-full md:w-64 bg-[#080808] border-r border-white/5 flex flex-col justify-between h-full p-6">
      <div className="space-y-8">
        <div className="flex items-center gap-3 px-2">
          <ShieldCheck className="text-blue-500" size={24} />
          <span className="text-lg font-outfit font-bold tracking-widest text-white">ADMIN</span>
        </div>
        
        <nav className="space-y-2">
          <button 
            onClick={() => setActiveView('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'dashboard' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
          >
            <LayoutDashboard size={18} />
            <span className="text-xs uppercase tracking-widest font-bold">Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveView('financeiro')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'financeiro' ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
          >
            <DollarSign size={18} />
            <span className="text-xs uppercase tracking-widest font-bold">Financeiro</span>
          </button>
          <button 
            onClick={() => setActiveView('configuracoes')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'configuracoes' ? 'bg-purple-600/10 text-purple-400 border border-purple-500/20' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
          >
            <Settings size={18} />
            <span className="text-xs uppercase tracking-widest font-bold">Configurações</span>
          </button>
        </nav>
      </div>

      <div className="space-y-3 pt-6 border-t border-white/5">
        <button onClick={onChangeAccount} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-all">
          <UserCog size={18} />
          <span className="text-xs uppercase tracking-widest font-bold">Alterar Conta</span>
        </button>
        <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20">
          <LogOut size={18} />
          <span className="text-xs uppercase tracking-widest font-bold">Sair do Sistema</span>
        </button>
      </div>
    </div>
  );

  const renderDashboardView = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-outfit font-light text-white">Visão Geral</h2>
        <p className="text-white/30 text-sm mt-1">Métricas de crescimento e saúde financeira.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0A0A0A] border border-white/5 p-6 rounded-3xl space-y-4">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-400"><Users size={20}/></div>
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-1 rounded">+12%</span>
          </div>
          <div>
            <h3 className="text-3xl font-bold text-white mb-1">{totalInscritos}</h3>
            <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Total Inscritos</p>
          </div>
        </div>
        
        <div className="bg-[#0A0A0A] border border-white/5 p-6 rounded-3xl space-y-4">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-400"><Zap size={20}/></div>
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-1 rounded">50% Conv.</span>
          </div>
          <div>
            <h3 className="text-3xl font-bold text-white mb-1">{assinantesAtivos}</h3>
            <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Assinantes Ativos</p>
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/5 p-6 rounded-3xl space-y-4">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-rose-500/10 rounded-2xl text-rose-400"><AlertCircle size={20}/></div>
            <span className="text-[10px] text-rose-400 font-bold bg-rose-500/10 px-2 py-1 rounded">3% Risco</span>
          </div>
          <div>
            <h3 className="text-3xl font-bold text-white mb-1">{inadimplentes}</h3>
            <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Inadimplentes</p>
          </div>
        </div>
      </div>

      {/* DRE Summary */}
      <div className="bg-[#0A0A0A] border border-white/5 p-8 rounded-[2.5rem] space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm uppercase tracking-widest font-bold text-white/60">Demonstrativo de Resultado (DRE)</h3>
          <div className="px-3 py-1 rounded-full bg-white/5 text-[10px] font-mono text-white/40">MARÇO 2024</div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
            <div className="flex items-center gap-3">
              <TrendingUp size={16} className="text-emerald-400" />
              <span className="text-xs uppercase tracking-wider font-bold text-emerald-200">Receita Bruta</span>
            </div>
            <span className="text-xl font-mono text-emerald-400">R$ {totalReceita.toLocaleString('pt-BR')}</span>
          </div>

          <div className="flex justify-between items-center p-4 bg-rose-500/5 border border-rose-500/10 rounded-2xl">
            <div className="flex items-center gap-3">
              <TrendingDown size={16} className="text-rose-400" />
              <span className="text-xs uppercase tracking-wider font-bold text-rose-200">Despesas Totais</span>
            </div>
            <span className="text-xl font-mono text-rose-400">- R$ {totalDespesa.toLocaleString('pt-BR')}</span>
          </div>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-dashed border-white/10"></div></div>
          </div>

          <div className="flex justify-between items-end p-6 bg-blue-500/10 border border-blue-500/20 rounded-[2rem]">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-blue-200 block mb-1">Resultado Líquido</span>
              <div className="flex items-center gap-2">
                 <span className="text-3xl font-mono font-bold text-white">R$ {resultadoLiquido.toLocaleString('pt-BR')}</span>
                 <span className={`text-xs font-bold px-2 py-0.5 rounded ${margemLucro >= 0 ? 'bg-emerald-500 text-black' : 'bg-rose-500 text-white'}`}>
                   {margemLucro.toFixed(1)}% Margem
                 </span>
              </div>
            </div>
            <Activity size={32} className="text-blue-500 opacity-50" />
          </div>
        </div>
      </div>
    </div>
  );

  const renderFinanceiroView = () => (
    <div className="space-y-8 animate-in fade-in duration-500 h-full flex flex-col">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-outfit font-light text-white">Gestão Financeira</h2>
          <p className="text-white/30 text-sm mt-1">Controle detalhado de entradas e saídas.</p>
        </div>
      </header>

      {/* Add Transaction Form */}
      <div className="bg-[#0A0A0A] border border-white/5 p-6 rounded-[2rem] space-y-4">
        <h3 className="text-xs uppercase tracking-widest font-bold text-white/40 mb-2">Nova Transação</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input 
            type="text" 
            placeholder="Descrição" 
            value={newTransaction.description}
            onChange={(e) => setNewTransaction({...newTransaction, description: e.target.value})}
            className="md:col-span-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50"
          />
          <input 
            type="number" 
            placeholder="Valor" 
            value={newTransaction.value || ''}
            onChange={(e) => setNewTransaction({...newTransaction, value: parseFloat(e.target.value)})}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50"
          />
          <select 
            value={newTransaction.type}
            onChange={(e) => setNewTransaction({...newTransaction, type: e.target.value as any})}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50"
          >
            <option value="receita">Receita</option>
            <option value="despesa">Despesa</option>
          </select>
          <button 
            onClick={handleAddTransaction}
            className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold uppercase text-[10px] tracking-widest transition-all flex items-center justify-center gap-2"
          >
            <Plus size={16} /> Adicionar
          </button>
        </div>
      </div>

      {/* Transactions List */}
      <div className="flex-1 overflow-y-auto pr-2 space-y-3">
        {transactions.map((t) => (
          <div key={t.id} className="group bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 p-4 rounded-2xl flex justify-between items-center transition-all">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${t.type === 'receita' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                {t.type === 'receita' ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
              </div>
              <div>
                <h4 className="text-sm font-medium text-white/90">{t.description}</h4>
                <div className="flex gap-2 text-[10px] text-white/40 font-mono mt-0.5">
                  <span>{t.date}</span>
                  <span>•</span>
                  <span>{t.category}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <span className={`text-sm font-mono font-bold ${t.type === 'receita' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {t.type === 'receita' ? '+' : '-'} R$ {t.value.toLocaleString('pt-BR')}
              </span>
              <button onClick={() => handleDeleteTransaction(t.id)} className="p-2 text-white/20 hover:text-rose-500 transition-colors">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderConfigView = () => (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-outfit font-light text-white">Configurações</h2>
          <p className="text-white/30 text-sm mt-1">Parâmetros globais do sistema AURA.</p>
        </div>
        <button 
          onClick={saveSettings}
          disabled={!hasUnsavedChanges}
          className={`px-8 py-3 rounded-xl font-bold uppercase text-[10px] tracking-widest transition-all flex items-center gap-2 ${hasUnsavedChanges ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg' : 'bg-white/5 text-white/20 cursor-not-allowed'}`}
        >
          <Save size={16} /> Salvar Alterações
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* General Settings */}
        <div className="bg-[#0A0A0A] border border-white/5 p-8 rounded-[2.5rem] space-y-6">
          <div className="flex items-center gap-3 text-purple-400 mb-2">
            <Lock size={20} />
            <h3 className="text-xs uppercase tracking-widest font-bold">Controle de Acesso</h3>
          </div>
          
          <div className="space-y-6">
            <div className="p-6 bg-white/5 rounded-3xl border border-white/5 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <AlertTriangle size={18} className={settings.maintenanceMode ? "text-amber-400" : "text-white/20"} />
                  <div>
                    <h4 className="text-sm font-medium text-white">Modo Manutenção</h4>
                    <p className="text-[10px] text-white/40">Bloqueia acesso a usuários não-admin</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleSettingChange('maintenanceMode', !settings.maintenanceMode)}
                  className={`w-12 h-6 rounded-full p-1 transition-all ${settings.maintenanceMode ? 'bg-amber-500' : 'bg-white/10'}`}
                >
                   <div className={`w-4 h-4 bg-white rounded-full transition-all ${settings.maintenanceMode ? 'translate-x-6' : ''}`} />
                </button>
              </div>
              
              {settings.maintenanceMode && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                  <label className="text-[9px] uppercase tracking-widest text-amber-400/80 font-bold ml-1">Mensagem de Aviso</label>
                  <input 
                    type="text" 
                    value={settings.maintenanceMessage}
                    onChange={(e) => handleSettingChange('maintenanceMessage', e.target.value)}
                    className="w-full bg-black/40 border border-amber-500/30 rounded-xl px-4 py-3 text-sm text-amber-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1 flex items-center gap-2"><Palette size={12}/> Cor Primária do App</label>
              <div className="flex gap-2">
                 <input 
                   type="color" 
                   value={settings.primaryColor}
                   onChange={(e) => handleSettingChange('primaryColor', e.target.value)}
                   className="h-12 w-20 bg-transparent border border-white/10 rounded-xl cursor-pointer"
                 />
                 <div className="flex-1 bg-white/5 border border-white/10 rounded-xl flex items-center px-4 text-xs font-mono text-white/60">
                   {settings.primaryColor}
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Checkout Settings */}
        <div className="bg-[#0A0A0A] border border-white/5 p-8 rounded-[2.5rem] space-y-6">
          <div className="flex items-center gap-3 text-emerald-400 mb-2">
            <CreditCard size={20} />
            <h3 className="text-xs uppercase tracking-widest font-bold">Checkout & Pagamentos</h3>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">URL de Checkout (Stripe/Hotmart)</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={settings.checkoutUrl}
                  onChange={(e) => handleSettingChange('checkoutUrl', e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                />
                <Globe size={16} className="absolute left-3 top-3.5 text-white/20" />
              </div>
              <p className="text-[9px] text-white/30 ml-1">Para onde o usuário será redirecionado ao clicar em "Assinar"</p>
            </div>
            
            <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex gap-3">
              <InfoIcon size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-[10px] text-emerald-100/80 leading-relaxed">
                Alterações na URL de checkout são aplicadas instantaneamente em todos os botões de conversão do aplicativo.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const InfoIcon = ({ size, className }: { size: number, className: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
  );

  return (
    <div className="flex flex-col md:flex-row h-screen bg-black overflow-hidden">
      {/* Sidebar */}
      {renderSidebar()}

      {/* Main Content Area */}
      <div className="flex-1 p-8 md:p-12 overflow-y-auto">
        {activeView === 'dashboard' && renderDashboardView()}
        {activeView === 'financeiro' && renderFinanceiroView()}
        {activeView === 'configuracoes' && renderConfigView()}
      </div>
    </div>
  );
};

export default AdminDashboard;
