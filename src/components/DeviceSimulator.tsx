import React, { useState, useEffect } from 'react';
import { 
  Wifi, Battery, Signal, RefreshCw, Eye, BookOpen, 
  Settings, Key, HeartPulse, Terminal, AlertCircle, HelpCircle, UserCheck
} from 'lucide-react';

interface DeviceSimulatorProps {
  children: React.ReactNode;
  activeRole: 'student' | 'tutor' | 'admin' | null;
  onSetPresetRole: (role: 'student' | 'tutor' | 'admin' | null) => void;
  onResetDatabase: () => void;
  onTriggerMockPush: () => void;
  onShowHelpToggle: () => void;
  showHelp: boolean;
}

export default function DeviceSimulator({
  children,
  activeRole,
  onSetPresetRole,
  onResetDatabase,
  onTriggerMockPush,
  onShowHelpToggle,
  showHelp
}: DeviceSimulatorProps) {
  // Dynamic clock simulation for top status bar
  const [deviceTime, setDeviceTime] = useState('08:00');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = now.getHours().toString().padStart(2, '0');
      const mins = now.getMinutes().toString().padStart(2, '0');
      setDeviceTime(`${hrs}:${mins}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-slate-800 flex flex-col md:flex-row items-stretch select-none font-sans overflow-hidden">
      
      {/* LEFT SIDEBAR: Platform Test & Presets Panel (Workspace Console) */}
      <div className="w-full md:w-80 lg:w-88 shrink-0 bg-[#0F172A] text-slate-100 p-5 border-b md:border-b-0 md:border-r border-[#1E293B] flex flex-col justify-between space-y-4 z-40 shadow-xl overflow-y-auto">
        
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-[#1565C0]/20 text-[#42A5F5] rounded-lg">
              <BookOpen size={20} className="animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-white uppercase">TutoresOn-Line</h1>
              <p className="text-[10px] text-[#94A3B8] font-mono">WORKSPACE PANEL</p>
            </div>
          </div>

          <div className="h-px bg-[#1E293B]"></div>

          {/* Quick-switch roles console */}
          <div className="space-y-2">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Key size={10} className="text-[#38BDF8]" />
              <span>Cuentas de Acceso Rápido</span>
            </h3>
            
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onSetPresetRole('student')}
                className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all duration-200 ${
                  activeRole === 'student'
                    ? 'bg-[#1565C0] text-white border-blue-500 shadow-md transform scale-[1.01]'
                    : 'bg-[#1E293B]/60 text-slate-300 border-[#334155] hover:border-slate-755 hover:bg-[#1E293B]'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-[11px] font-display">Estudiante de Prueba</p>
                  <p className="text-[9px] opacity-75 font-mono">alejandro@cul.edu.co</p>
                </div>
                <div className="h-2 w-2 rounded-full bg-blue-300"></div>
              </button>

              <button
                type="button"
                onClick={() => onSetPresetRole('tutor')}
                className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all duration-200 ${
                  activeRole === 'tutor'
                    ? 'bg-emerald-800 text-white border-emerald-500 shadow-md transform scale-[1.01]'
                    : 'bg-[#1E293B]/60 text-slate-300 border-[#334155] hover:border-slate-755 hover:bg-[#1E293B]'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-[11px] font-display">Tutor de Prueba</p>
                  <p className="text-[9px] opacity-75 font-mono">laura.tutor@gmail.com</p>
                </div>
                <div className="h-2 w-2 rounded-full bg-emerald-400"></div>
              </button>

              <button
                type="button"
                onClick={() => onSetPresetRole('admin')}
                className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all duration-200 ${
                  activeRole === 'admin'
                    ? 'bg-amber-800 text-white border-amber-500 shadow-md transform scale-[1.01]'
                    : 'bg-[#1E293B]/60 text-slate-300 border-[#334155] hover:border-slate-755 hover:bg-[#1E293B]'
                }`}
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-[11px] font-display">Administrador de Prueba</p>
                  <p className="text-[9px] opacity-75 font-mono">admin@tutoresonline.com</p>
                </div>
                <div className="h-2 w-2 rounded-full bg-amber-400"></div>
              </button>
            </div>
          </div>

          {/* Sandbox controls */}
          <div className="space-y-2 pt-1">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Controles de Sandbox</h3>
            
            <button
              onClick={onTriggerMockPush}
              className="w-full py-2 bg-[#1E293B] border border-[#334155] hover:bg-slate-800 text-[10px] font-bold text-slate-300 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>🔔 Enviar Alerta Push Simulada</span>
            </button>

            <button
              onClick={onShowHelpToggle}
              className={`w-full py-2 border text-[10px] font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors ${
                showHelp 
                  ? 'bg-blue-900/40 text-blue-300 border-blue-500/50' 
                  : 'bg-[#1E293B] border-[#334155] text-slate-300'
              }`}
            >
              <HelpCircle size={12} />
              <span>{showHelp ? 'Ocultar Casos de Prueba' : 'Ayuda: Casos de Negocio'}</span>
            </button>
          </div>

          {/* Business logic info help */}
          {showHelp && (
            <div className="bg-[#1E293B]/50 border border-[#334155] rounded-xl p-3 text-[10px] space-y-2 text-slate-300 leading-relaxed max-h-56 overflow-y-auto">
              <p className="font-bold text-white flex items-center gap-1 border-b border-[#334155] pb-1.5">
                <AlertCircle size={10} className="text-[#38BDF8] shrink-0" />
                <span>Flujos de Negocio de Prueba</span>
              </p>
              <ul className="list-disc pr-3 pl-3 space-y-1">
                <li><strong className="text-blue-300 font-semibold text-[10px]">Aceptación de Citas:</strong> El tutor cuenta con un timer real de 2 horas para aprobar o declinar cada reserva.</li>
                <li><strong className="text-blue-300 font-semibold text-[10px]">Agendamiento Exprés:</strong> Como alumno usa "Tutoría Exprés" para solicitar auxilio en tiempo real.</li>
                <li><strong className="text-blue-300 font-semibold text-[10px]">Modo Calificaciones:</strong> Valora tus clases en el "Historial de Tutorías" con estrellas una vez finalice el curso.</li>
                <li><strong className="text-blue-300 font-semibold text-[10px]">Fijación de Costos:</strong> Modifica la comisión global como Administrador para re-calcular precios.</li>
                <li><strong className="text-blue-300 font-semibold text-[10px]">Estatus de Ingreso:</strong> Los tutores nuevos requieren aprobación previa de su portafolio académica por el Admin.</li>
              </ul>
            </div>
          )}

        </div>

        <div className="pt-4 border-t border-[#1E293B] text-center space-y-2">
          <p className="text-[9px] text-[#475569] font-medium leading-normal">
            TutoresOn-Line Web Module v2.0 • Diseñado para Escritorio y Mobile
          </p>
          <button
            onClick={() => {
              if (confirm('¿Deseas restablecer de fábrica todos los datos estudiantiles y de tutores en esta máquina?')) {
                onResetDatabase();
              }
            }}
            className="text-[9px] font-bold text-red-400 hover:text-red-300 underline flex items-center justify-center gap-1 mx-auto font-mono"
          >
            <RefreshCw size={8} />
            <span>Restaurar Base de Datos Local</span>
          </button>
        </div>

      </div>

      {/* RIGHT SIDE: SaaS Responsive Desktop Portal view */}
      <div className="flex-1 flex flex-col relative overflow-hidden bg-[#F0F4F8]">
        
        {/* Full workspace screen rendering */}
        <div className="flex-1 overflow-hidden relative bg-[#F0F4F8] flex flex-col h-full">
          {children}
        </div>

      </div>

    </div>
  );
}
