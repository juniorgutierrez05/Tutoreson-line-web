import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, Settings, FileText, Check, Trash2, Edit2, 
  TrendingUp, BookOpen, UserCheck, DollarSign, Calendar, Info, 
  Star, AlertTriangle, ShieldCheck, HeartPulse
} from 'lucide-react';
import { TutorProfile, TutoringSession, AppNotification } from '../types';

interface RoleAdminProps {
  tutors: TutorProfile[];
  sessions: TutoringSession[];
  commissionPercentage: number;
  onUpdateCommission: (percent: number) => void;
  onApproveTutor: (tutorId: string) => void;
  onRejectTutor: (tutorId: string) => void;
  onModerateReview: (tutorId: string, reviewId: string, action: 'approve' | 'delete') => void;
}

export default function RoleAdmin({
  tutors,
  sessions,
  commissionPercentage,
  onUpdateCommission,
  onApproveTutor,
  onRejectTutor,
  onModerateReview
}: RoleAdminProps) {
  // Navigation
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'tutors' | 'moderation' | 'commission' | 'reports'>('dashboard');

  // Local state for commission input
  const [commissionInput, setCommissionInput] = useState<string>(commissionPercentage.toString());

  // Statistics summaries
  const statsKPIs = useMemo(() => {
    // Total tutoring sessions this month (confirmada/completada)
    const validSessions = sessions.filter(s => s.status === 'confirmada' || s.status === 'completada');
    const totalTutoring = validSessions.length;

    // Platform commissions total sum
    const totalCommissions = validSessions.reduce((acc, curr) => acc + curr.commission, 0);

    // Active approved tutors
    const activeTutors = tutors.filter(t => t.isApproved).length;

    // Pending approvals
    const pendingTutors = tutors.filter(t => !t.isApproved).length;

    // Flagged reviews across all tutors
    let reportedReviewsCount = 0;
    tutors.forEach(t => {
      t.reviews.forEach(r => {
        if (r.reported || !r.isApproved) {
          reportedReviewsCount++;
        }
      });
    });

    return {
      totalTutoring,
      totalCommissions,
      activeTutors,
      pendingTutors,
      reportedReviewsCount
    };
  }, [sessions, tutors]);

  // List of pending tutors
  const pendingTutorsList = useMemo(() => {
    return tutors.filter(t => !t.isApproved);
  }, [tutors]);

  // List of flagged comments representing reviews that require moderation
  const reportedReviewsList = useMemo(() => {
    const list: Array<{ tutorId: string; tutorName: string; review: any }> = [];
    tutors.forEach(t => {
      t.reviews.forEach(r => {
        // Include review if not approved yet or specifically reported
        if (!r.isApproved || r.reported) {
          list.push({
            tutorId: t.id,
            tutorName: t.name,
            review: r
          });
        }
      });
    });
    return list;
  }, [tutors]);

  // Subject statistics for reports
  const hotSubjectStats = useMemo(() => {
    const counts: { [subj: string]: number } = {};
    sessions.forEach(s => {
      counts[s.subject] = (counts[s.subject] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [sessions]);

  const handleSaveCommission = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(commissionInput);
    if (isNaN(parsed) || parsed < 0 || parsed > 90) {
      alert('La comisión debe ser un porcentaje válido entre 0% y 90%');
      return;
    }
    onUpdateCommission(parsed);
    alert(`¡La comisión de la plataforma se configuró exitosamente en ${parsed}%! Esta tasa afectará a todas las reservas nuevas.`);
  };

  return (
    <div className="flex flex-col h-full bg-[#F0F4F8] text-slate-800 font-sans">
      
      {/* Admin header navbar */}
      <div className="bg-[#1565C0] text-white px-4 py-3 pb-4 flex items-center justify-between shadow-sm shrink-0 rounded-b-2xl">
        <div>
          <h1 className="text-base font-extrabold tracking-tight font-display">TutoresOn-Line</h1>
          <p className="text-[9px] opacity-75 font-mono">PANEL DE ADMINISTRADOR</p>
        </div>

        <div className="flex items-center gap-1.5 bg-red-800/40 px-2.5 py-0.5 rounded-full border border-red-500/20 text-white font-bold text-[8px] uppercase tracking-wider font-mono">
          <ShieldAlert size={9} className="animate-pulse" />
          <span>Seguridad</span>
        </div>
      </div>

      {/* Viewport content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 pb-20">
        <AnimatePresence mode="wait">
          
          {/* A. DASHBOARD PANEL */}
          {currentTab === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <h2 className="text-xs font-extrabold text-[#1565C0] uppercase tracking-wider font-mono px-1">KPIs de Rendimiento</h2>

              {/* Grid of KPI cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm hover:border-[#1565C0]/20 transition-all">
                  <span className="text-slate-400 text-[9px] font-extrabold block uppercase tracking-wider font-mono">Semanales</span>
                  <p className="text-lg font-black text-[#1565C0] tracking-tight mt-1">{statsKPIs.totalTutoring} clases</p>
                  <span className="text-[9px] text-slate-400 font-medium">Dictadas en firme</span>
                </div>

                <div className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm hover:border-emerald-200 transition-all">
                  <span className="text-slate-400 text-[9px] font-extrabold block uppercase tracking-wider font-mono">Comisiones</span>
                  <p className="text-lg font-black text-[#2E7D32] tracking-tight mt-1">${statsKPIs.totalCommissions.toLocaleString()}</p>
                  <span className="text-[9px] text-slate-400 font-medium">Tasa del {commissionPercentage}%</span>
                </div>

                <div className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm transition-all">
                  <span className="text-slate-400 text-[9px] font-extrabold block uppercase tracking-wider font-mono">Activos</span>
                  <p className="text-lg font-black text-slate-800 tracking-tight mt-1">{statsKPIs.activeTutors} asesores</p>
                  <span className="text-[9px] text-slate-400 font-medium">Verificados listos</span>
                </div>

                <div className="bg-amber-50/70 p-4 rounded-[24px] border border-slate-100 shadow-sm transition-all">
                  <span className="text-amber-800 text-[9px] font-extrabold block uppercase tracking-wider font-mono">Pre-Registro</span>
                  <p className="text-lg font-black text-amber-700 tracking-tight mt-1">{statsKPIs.pendingTutors} en cola</p>
                  <span className="text-[9px] text-amber-600 font-medium">Esperando aprobación</span>
                </div>
              </div>

              {/* Quick Actions Router */}
              <div className="space-y-2.5">
                <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-1">Módulos de Negocio</h3>
                
                <div className="space-y-2">
                  <button
                    onClick={() => setCurrentTab('tutors')}
                    className="w-full bg-white border border-slate-100 p-3 rounded-[20px] hover:border-blue-400 flex items-center justify-between shadow-sm text-left transition-all"
                  >
                    <div className="flex gap-3 items-center">
                      <div className="p-2 bg-blue-50 text-brand-blue rounded-xl">
                        <UserCheck size={16} />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs text-slate-800 font-display">Ingreso de Tutores</h4>
                        <p className="text-[10px] text-slate-400">Verificaciones académicas</p>
                      </div>
                    </div>
                    {statsKPIs.pendingTutors > 0 && (
                      <span className="bg-amber-500 text-white text-[9px] font-bold h-4.5 px-2 rounded-full flex items-center justify-center">
                        {statsKPIs.pendingTutors} PEN
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setCurrentTab('moderation')}
                    className="w-full bg-white border border-slate-100 p-3 rounded-[20px] hover:border-blue-400 flex items-center justify-between shadow-sm text-left transition-all"
                  >
                    <div className="flex gap-3 items-center">
                      <div className="p-2 bg-orange-50 text-orange-600 rounded-xl">
                        <AlertTriangle size={16} />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs text-slate-800 font-display">Moderador</h4>
                        <p className="text-[10px] text-slate-400">Auditar revisiones de alumnos</p>
                      </div>
                    </div>
                    {statsKPIs.reportedReviewsCount > 0 && (
                      <span className="bg-red-500 text-white text-[9px] font-bold h-4.5 px-2 rounded-full flex items-center justify-center">
                        {statsKPIs.reportedReviewsCount}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setCurrentTab('commission')}
                    className="w-full bg-white border border-slate-100 p-3 rounded-[20px] hover:border-blue-400 flex items-center justify-between shadow-sm text-left transition-all"
                  >
                    <div className="flex gap-3 items-center">
                      <div className="p-2 bg-green-50 text-brand-success rounded-xl">
                        <DollarSign size={16} />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs text-slate-800 font-display">Regulación de Arancel</h4>
                        <p className="text-[10px] text-slate-400">Actual: {commissionPercentage}% de intermediación</p>
                      </div>
                    </div>
                    <Settings size={14} className="text-slate-400" />
                  </button>

                  <button
                    onClick={() => setCurrentTab('reports')}
                    className="w-full bg-white border border-slate-100 p-3 rounded-[20px] hover:border-blue-400 flex items-center justify-between shadow-sm text-left transition-all"
                  >
                    <div className="flex gap-3 items-center">
                      <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                        <TrendingUp size={16} />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs text-slate-800 font-display">Reportes y KPIs</h4>
                        <p className="text-[10px] text-slate-400 font-medium">Asignaturas más requeridas por alumnos</p>
                      </div>
                    </div>
                    <Info size={14} className="text-[#1565C0]" />
                  </button>
                </div>
              </div>

            </motion.div>
          )}

          {/* B. TUTOR VERIFICATIONS MODULE */}
          {currentTab === 'tutors' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <h2 className="text-base font-bold text-slate-800">Validar Cuentas de Tutores</h2>

              <div className="space-y-3">
                {pendingTutorsList.map((t) => (
                  <div key={t.id} className="bg-white border rounded-xl p-4 shadow-3xs space-y-3.5">
                    <div className="flex gap-3 items-start">
                      <img 
                        src={t.avatarUrl} 
                        alt={t.name}
                        className="h-10 w-10 rounded-full object-cover shrink-0 ring-2 ring-slate-100"
                        referrerPolicy="no-referrer"
                      />
                      <div className="space-y-0.5">
                        <h3 className="font-bold text-xs text-slate-800">{t.name}</h3>
                        <p className="text-[10px] font-semibold text-slate-400">{t.email}</p>
                        <p className="text-[10px] text-slate-500 font-bold">{t.education}</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 border p-3 rounded-lg text-[10px] font-medium space-y-1">
                      <p className="text-slate-400 block uppercase font-bold text-[8px]">Materias declaradas:</p>
                      <p className="text-slate-700 font-bold">{t.subjects.join(', ')}</p>
                      <div className="h-px bg-slate-200 my-1"></div>
                      <p className="text-slate-400 block uppercase font-bold text-[8px]">Biografía inicial:</p>
                      <p className="text-slate-500 italic leading-snug">"{t.description}"</p>
                    </div>

                    {/* Verification Document simulated link */}
                    <div className="flex items-center justify-between bg-blue-50 border border-blue-100 p-2.5 rounded-lg">
                      <div className="flex items-center gap-1.5 text-brand-blue">
                        <FileText size={14} />
                        <span className="text-[10px] font-bold">Documento_Validacion_Copa.pdf</span>
                      </div>
                      
                      <button 
                        type="button"
                        onClick={() => alert(`Visualizando de manera simulada el documento de: ${t.name}. Todo en regla.`)}
                        className="text-[9px] font-bold text-brand-blue underline"
                      >
                        Inspeccionar
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => onRejectTutor(t.id)}
                        className="flex-1 py-1.5 bg-red-50 text-brand-danger border border-red-200 rounded-lg text-[11px] font-bold hover:bg-red-100"
                      >
                        Rechazar Tutor
                      </button>
                      <button
                        onClick={() => onApproveTutor(t.id)}
                        className="flex-1 py-1.5 bg-green-700 text-white rounded-lg text-[11px] font-bold hover:bg-green-800 flex items-center justify-center gap-1"
                      >
                        <Check size={14} />
                        <span>Aprobar Tutor</span>
                      </button>
                    </div>
                  </div>
                ))}

                {pendingTutorsList.length === 0 && (
                  <div className="bg-white/80 border p-6 text-center text-xs text-slate-400 rounded-xl">
                    No hay tutores pendientes de validación en este momento.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* C. MODERATION MODULE */}
          {currentTab === 'moderation' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <h2 className="text-base font-bold text-slate-800">Moderar Reseñas de Estudiantes</h2>

              <div className="space-y-3">
                {reportedReviewsList.map(({ tutorId, tutorName, review }) => (
                  <div key={review.id} className="bg-white border rounded-xl p-3.5 shadow-3xs space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] bg-red-50 text-brand-danger font-bold px-2 py-0.5 rounded border border-red-100">
                          Reseña No Validada
                        </span>
                        <h4 className="font-bold text-xs text-slate-800 mt-1">De: {review.studentName}</h4>
                        <p className="text-[10px] text-slate-400 font-medium">Para tutor: <span className="text-brand-blue font-bold">{tutorName}</span></p>
                      </div>

                      <div className="flex text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            size={10} 
                            className={i < review.rating ? "fill-current" : "text-slate-200"} 
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-500 bg-slate-50/70 p-2.5 rounded border leading-relaxed">
                      "{review.comment}"
                    </p>

                    <div className="flex justify-end gap-2 text-[10px] font-bold">
                      <button
                        onClick={() => onModerateReview(tutorId, review.id, 'delete')}
                        className="px-3.5 py-1.5 bg-red-50 text-brand-danger border border-red-100 rounded-lg"
                      >
                        Eliminar Reseña
                      </button>
                      <button
                        onClick={() => onModerateReview(tutorId, review.id, 'approve')}
                        className="px-3.5 py-1.5 bg-green-50 text-brand-success border border-green-100 rounded-lg"
                      >
                        Aprobar y Mostrar
                      </button>
                    </div>
                  </div>
                ))}

                {reportedReviewsList.length === 0 && (
                  <div className="bg-white/80 border p-6 text-center text-xs text-slate-400 rounded-xl">
                    No hay comentarios pendientes de revisión o reportados.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* D. CONFIGURE REVENUE COMMISSION */}
          {currentTab === 'commission' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <h2 className="text-base font-bold text-slate-800">Ajuste de Comisiones de Intermediación</h2>

              <div className="bg-white border rounded-xl p-4 shadow-sm space-y-4">
                <div className="flex gap-2 bg-blue-50 border border-blue-100 p-3 rounded-xl text-xs text-slate-600 leading-relaxed">
                  <Info className="text-brand-blue shrink-0 mt-0.5" size={16} />
                  <p>
                    La comisión es el cargo porcentual que TutoresOn-Line cobra al estudiante por cada hora reservada. El tutor recibe la tarifa neta (Tarifa hora - Comisión).
                  </p>
                </div>

                <form onSubmit={handleSaveCommission} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Tasa de Comisión (%)</label>
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="15"
                        value={commissionInput}
                        onChange={(e) => setCommissionInput(e.target.value)}
                        className="w-full bg-slate-50 border rounded-lg p-2.5 text-xs font-mono font-bold text-brand-blue focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="absolute right-3 top-2.5 font-bold text-slate-400">%</span>
                    </div>
                    <span className="block text-[9px] text-slate-400 mt-1">Tasa actualmente configurada en plataforma: {commissionPercentage}%</span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-brand-blue hover:bg-brand-blue-dark text-white font-bold text-xs rounded-xl text-center shadow-xs uppercase tracking-wider"
                  >
                    Guardar Nueva Comisión
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* E. SIMPLE CHARTS AND REPORTS */}
          {currentTab === 'reports' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <h2 className="text-base font-bold text-slate-800">Análisis y Estadísticas KPI</h2>

              {/* Graphic 1: Materias más solicitadas */}
              <div className="bg-white border rounded-xl p-4 shadow-3xs space-y-3">
                <h3 className="text-xs font-bold text-slate-600 uppercase flex items-center gap-1">
                  <BookOpen size={14} className="text-brand-blue" />
                  <span>Materias Más Solicitadas</span>
                </h3>

                <div className="space-y-2 pt-1">
                  {hotSubjectStats.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-2">Sin solicitudes registradas para graficar.</p>
                  ) : (
                    hotSubjectStats.map(([subj, count]) => {
                      // Calculate percentage width for a nice custom SVG bar
                      const max = Math.max(...hotSubjectStats.map(x => x[1]));
                      const pct = Math.round((count / max) * 100);
                      return (
                        <div key={subj} className="space-y-1">
                          <div className="flex justify-between text-[10px] font-bold">
                            <span className="text-slate-700">{subj}</span>
                            <span className="text-brand-blue">{count} clases agendadas</span>
                          </div>
                          
                          {/* Beautiful SVG-like rounded bar */}
                          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-brand-blue rounded-full transition-all"
                              style={{ width: `${pct}%`, backgroundColor: '#1565C0' }}
                            ></div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Graphic 2: Incomes projection */}
              <div className="bg-white border rounded-xl p-4 shadow-3xs space-y-2">
                <h3 className="text-xs font-bold text-slate-600 uppercase flex items-center gap-1">
                  <DollarSign size={14} className="text-brand-success" />
                  <span>Análisis Mensual de Ingresos</span>
                </h3>

                {/* SVG Line Graph */}
                <div className="pt-3 flex justify-center">
                  <svg viewBox="0 0 300 120" className="w-full h-24 overflow-visible">
                    {/* Grid lines */}
                    <line x1="20" y1="20" x2="280" y2="20" stroke="#e2e8f0" strokeDasharray="3" />
                    <line x1="20" y1="60" x2="280" y2="60" stroke="#e2e8f0" strokeDasharray="3" />
                    <line x1="20" y1="100" x2="280" y2="100" stroke="#e2e8f0" strokeDasharray="3" />

                    {/* Path representing values: Ene(10k) Feb(30k) Mar(60k) Abr(90k) May(140k) */}
                    <path 
                      d="M 20 100 L 80 85 L 140 70 L 200 45 L 280 25" 
                      fill="none" 
                      stroke="#2E7D32" 
                      strokeWidth="2.5" 
                      strokeLinecap="round"
                    />

                    {/* Dots for points */}
                    <circle cx="20" cy="100" r="3.5" fill="#2E7D32" />
                    <circle cx="80" cy="85" r="3.5" fill="#2E7D32" />
                    <circle cx="140" cy="70" r="3.5" fill="#2E7D32" />
                    <circle cx="200" cy="45" r="3.5" fill="#2E7D32" />
                    <circle cx="280" cy="25" r="3.5" fill="#2E7D32" />

                    {/* Numeric Tooltips */}
                    <text x="25" y="94" fontSize="7" fontWeight="bold" fill="#64748b">$20k</text>
                    <text x="85" y="78" fontSize="7" fontWeight="bold" fill="#64748b">$90k</text>
                    <text x="145" y="63" fontSize="7" fontWeight="bold" fill="#64748b">$180k</text>
                    <text x="202" y="38" fontSize="7" fontWeight="bold" fill="#64748b">$340k</text>
                    <text x="260" y="16" fontSize="7" fontWeight="bold" fill="#2E7D32">COP ${statsKPIs.totalCommissions.toLocaleString()}</text>

                    {/* Month labels */}
                    <text x="15" y="115" fontSize="7" fontWeight="bold" fill="#94a3b8">Ene</text>
                    <text x="75" y="115" fontSize="7" fontWeight="bold" fill="#94a3b8">Feb</text>
                    <text x="135" y="115" fontSize="7" fontWeight="bold" fill="#94a3b8">Mar</text>
                    <text x="195" y="115" fontSize="7" fontWeight="bold" fill="#94a3b8">Abr</text>
                    <text x="270" y="115" fontSize="7" fontWeight="bold" fill="#1e293b">Mayo</text>
                  </svg>
                </div>
                <p className="text-[9px] text-slate-400 text-center leading-normal pt-1">Proyección incremental en comisiones recolectadas por la plataforma.</p>
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Persistent Bottom navigation for Admin View styling */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200/80 px-4 py-2 shrink-0 z-20 shadow-md">
        <div className="max-w-xl mx-auto w-full flex items-center justify-between">
          <button
            onClick={() => setCurrentTab('dashboard')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 ${
              currentTab === 'dashboard' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <TrendingUp size={18} />
            <span className="text-[9px] font-bold">Métricas</span>
          </button>

          <button
            onClick={() => setCurrentTab('tutors')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 relative ${
              currentTab === 'tutors' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <div className="relative">
              <UserCheck size={18} />
              {statsKPIs.pendingTutors > 0 && (
                <span className="absolute -top-1 -right-1 h-2 w-2 bg-amber-500 rounded-full"></span>
              )}
            </div>
            <span className="text-[9px] font-bold">Aprobaciones</span>
          </button>

          <button
            onClick={() => setCurrentTab('moderation')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 relative ${
              currentTab === 'moderation' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <div className="relative">
              <Settings size={18} />
              {statsKPIs.reportedReviewsCount > 0 && (
                <span className="absolute -top-1 -right-1 h-2 w-2 bg-red-650 rounded-full"></span>
              )}
            </div>
            <span className="text-[9px] font-bold">Moderar</span>
          </button>

          <button
            onClick={() => setCurrentTab('commission')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 ${
              currentTab === 'commission' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <DollarSign size={18} />
            <span className="text-[9px] font-bold">Config</span>
          </button>
        </div>
      </div>
    </div>
  );
}
