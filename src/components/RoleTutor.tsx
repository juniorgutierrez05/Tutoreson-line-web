import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, Clock, Check, X, SwitchCamera, LogOut, CheckCircle, 
  Trash2, Plus, Edit2, DollarSign, ArrowRight, User, AlertCircle, 
  Star, Briefcase, ChevronRight, Video, FileText, Settings, ListCollapse
} from 'lucide-react';
import { TutorProfile, TutoringSession, AppNotification } from '../types';
import { DISPONIBLES_MATERIAS } from '../data';

interface RoleTutorProps {
  tutorProfile: TutorProfile | null;
  sessions: TutoringSession[];
  notifications: AppNotification[];
  commissionPercentage: number;
  onUpdateTutorProfile: (updated: TutorProfile) => void;
  onAcceptSession: (sessionId: string) => void;
  onRejectSession: (sessionId: string) => void;
  onToggleAvailabilitySlug: (dateStr: string, hourStr: string) => void;
}

export default function RoleTutor({
  tutorProfile,
  sessions,
  notifications,
  commissionPercentage,
  onUpdateTutorProfile,
  onAcceptSession,
  onRejectSession,
  onToggleAvailabilitySlug
}: RoleTutorProps) {
  // Current View states
  const [currentView, setCurrentView] = useState<'dashboard' | 'calendar' | 'solicitudes' | 'sesiones' | 'perfil' | 'ingresos'>('dashboard');

  // Local state for profile editor
  const [editedName, setEditedName] = useState(tutorProfile?.name || '');
  const [editedPrice, setEditedPrice] = useState(tutorProfile?.pricePerHour.toString() || '');
  const [editedSubjects, setEditedSubjects] = useState<string[]>(tutorProfile?.subjects || []);
  const [editedDesc, setEditedDesc] = useState(tutorProfile?.description || '');
  const [editedModality, setEditedModality] = useState<'virtual' | 'presencial' | 'ambas'>(tutorProfile?.modality || 'virtual');

  // Availability calendar state
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>('2026-05-26');
  const [repeatWeeklyFlag, setRepeatWeeklyFlag] = useState<boolean>(false);
  const [newSlotInput, setNewSlotInput] = useState<string>('09:00');

  // Simulated live countdown timer for pending requests
  const [countdownTicks, setCountdownTicks] = useState<number>(7200); // 2 hours in secs

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdownTicks(prev => {
        if (prev <= 1) return 7200; // loop back
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync profile fields if tutor profile changes from root
  useEffect(() => {
    if (tutorProfile) {
      setEditedName(tutorProfile.name);
      setEditedPrice(tutorProfile.pricePerHour.toString());
      setEditedSubjects(tutorProfile.subjects);
      setEditedDesc(tutorProfile.description);
      setEditedModality(tutorProfile.modality);
    }
  }, [tutorProfile]);

  // Format countdown
  const formatCountdown = (totalSecs: number) => {
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hours}h ${mins}m ${secs}s`;
  };

  const currentTutorSessions = useMemo(() => {
    return sessions.filter(s => s.tutorId === (tutorProfile?.id || 'tutor-laura'));
  }, [sessions, tutorProfile]);

  // Solicitudes pendientes
  const pendingRequests = useMemo(() => {
    return currentTutorSessions.filter(s => s.status === 'pendiente');
  }, [currentTutorSessions]);

  // Sessions for today
  const todaysSessionsCount = useMemo(() => {
    const todayStr = '2026-05-26'; // Constant mock date
    return currentTutorSessions.filter(s => s.date === todayStr && s.status === 'confirmada').length;
  }, [currentTutorSessions]);

  // Calculate earnings
  const financialEarnings = useMemo(() => {
    let rawTotal = 0;
    let commissionsVal = 0;
    
    currentTutorSessions.forEach(s => {
      if (s.status === 'completada' || s.status === 'confirmada') {
        rawTotal += s.price;
        commissionsVal += s.commission;
      }
    });

    return {
      totalCalculated: rawTotal,
      taxedCommissions: commissionsVal,
      netEarnings: rawTotal - commissionsVal
    };
  }, [currentTutorSessions]);

  const handleSaveProfileForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorProfile) return;

    onUpdateTutorProfile({
      ...tutorProfile,
      name: editedName,
      pricePerHour: parseInt(editedPrice) || 30000,
      description: editedDesc,
      subjects: editedSubjects,
      modality: editedModality
    });

    alert('¡Tu perfil de Tutor ha sido modificado y guardado correctamente!');
    setCurrentView('dashboard');
  };

  const handleToggleSubjectSelector = (subjectName: string) => {
    if (editedSubjects.includes(subjectName)) {
      setEditedSubjects(editedSubjects.filter(it => it !== subjectName));
    } else {
      setEditedSubjects([...editedSubjects, subjectName]);
    }
  };

  // Add hourly slot to specific date
  const handleAddSlotToDate = () => {
    if (!tutorProfile) return;
    onToggleAvailabilitySlug(selectedCalendarDate, newSlotInput);
  };

  const handleRemoveSlotFromDate = (hour: string) => {
    if (!tutorProfile) return;
    onToggleAvailabilitySlug(selectedCalendarDate, hour);
  };

  const unreadNotifCount = useMemo(() => {
    return notifications.filter(n => n.userId === 'tutor' && !n.read).length;
  }, [notifications]);

  return (
    <div className="flex flex-col h-full bg-[#F0F4F8] text-slate-800 font-sans">
      
      {/* Tutor Header nav */}
      <div className="bg-[#1565C0] text-white px-4 py-3 pb-4 flex items-center justify-between shadow-sm shrink-0 rounded-b-2xl">
        <div>
          <h1 className="text-base font-extrabold tracking-tight font-display">TutoresOn-Line</h1>
          <p className="text-[9px] opacity-75 font-mono">PANEL DEL TUTOR</p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Bajo demanda Quick switch toggler */}
          <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/10 shadow-3xs">
            <span className="text-[8px] font-extrabold text-green-300 uppercase tracking-wider">Activo</span>
            <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse"></div>
          </div>

          <div className="h-7 w-7 rounded-lg bg-white text-[#1565C0] flex items-center justify-center font-extrabold text-xs shadow-xs">
            {tutorProfile?.name ? tutorProfile.name.charAt(0) : 'T'}
          </div>
        </div>
      </div>

      {/* Main Viewport Container */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 pb-20">
        <AnimatePresence mode="wait">
          
          {/* 1. TUTOR DASHBOARD */}
          {currentView === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              {/* Greeting */}
              <div className="bg-white border border-slate-100 rounded-[28px] p-5 shadow-sm space-y-3">
                <p className="text-[#1565C0] text-[9px] font-extrabold uppercase tracking-widest font-mono">Bienvenido Asesor</p>
                <h2 className="text-lg font-bold text-slate-800 font-display tracking-tight leading-none">{tutorProfile?.name || 'Laura Jiménez'}</h2>
                <div className="flex items-center gap-3 text-xs">
                  <div className="flex text-amber-500 font-extrabold items-center gap-0.5">
                    <Star size={12} className="fill-current" />
                    <span>{tutorProfile?.rating || '4.9'}</span>
                  </div>
                  <span className="text-slate-300">|</span>
                  <p className="text-slate-500 text-[11px] font-medium leading-normal">
                    Foco: <span className="font-semibold text-[#1565C0]">{tutorProfile?.subjects.slice(0, 2).join(', ')}</span>
                  </p>
                </div>

                {!tutorProfile?.isApproved && (
                  <div className="mt-2 text-[10px] bg-amber-50 border border-amber-200/60 text-amber-800 p-3 rounded-2xl flex items-start gap-2 leading-relaxed">
                    <AlertCircle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                    <p className="font-semibold">Perfil en pre-aprobación del administrador. No recibirás alumnos hasta ser validado.</p>
                  </div>
                )}
              </div>

              {/* Stats overview boxes */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm flex flex-col justify-between hover:border-[#1565C0]/20 transition-all">
                  <div className="space-y-1">
                    <span className="text-slate-400 text-[9px] font-extrabold uppercase tracking-wider block font-mono">Clases Hoy</span>
                    <h3 className="text-lg font-black text-[#1565C0] tracking-tight">{todaysSessionsCount} confirmadas</h3>
                  </div>
                  <button 
                    onClick={() => setCurrentView('sesiones')}
                    className="mt-3 text-left text-[9px] font-extrabold text-[#1565C0] flex items-center gap-0.5 hover:underline"
                  >
                    <span>Ver agenda</span>
                    <ArrowRight size={10} />
                  </button>
                </div>

                <div className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm flex flex-col justify-between hover:border-emerald-200 transition-all">
                  <div className="space-y-1">
                    <span className="text-slate-400 text-[9px] font-extrabold uppercase tracking-wider block font-mono">Wallet Neto</span>
                    <h3 className="text-lg font-black text-[#2E7D32] tracking-tight">${financialEarnings.netEarnings.toLocaleString()} COP</h3>
                  </div>
                  <button 
                    onClick={() => setCurrentView('ingresos')}
                    className="mt-3 text-left text-[9px] font-extrabold text-[#2E7D32] flex items-center gap-0.5 hover:underline"
                  >
                    <span>Ver detalle</span>
                    <ArrowRight size={10} />
                  </button>
                </div>
              </div>

              {/* Solicitudes de reserva pendientes */}
              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Solicitudes por Aceptar</h3>
                  <span className="text-[8px] font-black uppercase text-[#1565C0] tracking-wider bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100/40">
                    {pendingRequests.length} PEN
                  </span>
                </div>

                <div className="space-y-2">
                  {pendingRequests.map((s) => (
                    <div key={s.id} className="bg-white p-4 border border-amber-200/50 rounded-[24px] shadow-sm space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <span className="text-[9px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200/40 px-2 py-0.5 rounded-lg inline-block">
                            {s.subject}
                          </span>
                          <h4 className="font-extrabold text-xs text-slate-800">Estudiante: {s.studentName}</h4>
                          <p className="text-[9px] font-medium text-slate-400 font-mono">{s.studentEmail}</p>
                        </div>
                        <div className="text-right">
                          <span className="block text-xs font-black text-[#1565C0]">
                            ${s.price.toLocaleString()} COP
                          </span>
                          <span className="block text-[8px] text-slate-400 font-mono">Arancel: -{commissionPercentage}%</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100 font-medium">
                        <div className="flex items-center gap-1">
                          <Calendar size={11} className="text-slate-400" />
                          <span>{s.date}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={11} className="text-slate-400" />
                          <span className="capitalize">{s.time} ({s.modality})</span>
                        </div>
                      </div>

                      {/* Ticker simulating 2h limit */}
                      <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-50">
                        <div className="flex items-center gap-1 text-red-700 font-bold font-mono text-[9px]">
                          <Clock size={11} className="animate-spin text-red-500" style={{ animationDuration: '6s' }} />
                          <span>Límite: {formatCountdown(countdownTicks)}</span>
                        </div>

                        <div className="flex gap-1.5 shrink-0">
                          <button
                            onClick={() => onRejectSession(s.id)}
                            className="bg-red-50 hover:bg-red-150 text-[#C62828] p-1.5 rounded-xl border border-red-100 transition-colors"
                            title="Rechazar"
                          >
                            <X size={13} />
                          </button>
                          <button
                            onClick={() => onAcceptSession(s.id)}
                            className="bg-green-50 hover:bg-green-100 text-[#2E7D32] px-3 py-1 rounded-xl border border-green-150 font-bold text-[10px] transition-all"
                          >
                            Aceptar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {pendingRequests.length === 0 && (
                    <div className="bg-white/50 border border-dashed border-slate-200/80 rounded-[20px] p-6 text-center text-xs text-slate-400">
                      No tienes solicitudes académicas pendientes.
                    </div>
                  )}
                </div>
              </div>

              {/* Botones de navegación directa grandes (Bento-fied) */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  onClick={() => setCurrentView('calendar')}
                  className="p-4 bg-white border border-slate-100 rounded-[24px] hover:border-blue-200 text-left flex items-center justify-between shadow-sm transition-all"
                >
                  <div className="space-y-0.5">
                    <h4 className="font-extrabold text-xs text-slate-800 font-display">Mi Turnario</h4>
                    <span className="text-[10px] text-slate-400 block leading-none">Editar horas</span>
                  </div>
                  <Calendar size={18} className="text-[#1565C0] shrink-0" />
                </button>

                <button
                  onClick={() => setCurrentView('perfil')}
                  className="p-4 bg-white border border-slate-100 rounded-[24px] hover:border-blue-200 text-left flex items-center justify-between shadow-sm transition-all"
                >
                  <div className="space-y-0.5">
                    <h4 className="font-extrabold text-xs text-slate-800 font-display">Tutor Datos</h4>
                    <span className="text-[10px] text-slate-400 block leading-none">Precios, descripción</span>
                  </div>
                  <User size={18} className="text-[#1565C0] shrink-0" />
                </button>
              </div>

            </motion.div>
          )}

          {/* 2. CALENDAR / AVAILABILITY EDITOR */}
          {currentView === 'calendar' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold text-slate-800">Disponibilidad para Alumnos</h2>
                <span className="text-[9px] bg-blue-50 text-brand-blue font-bold px-2 py-0.5 rounded border">
                  Agenda del mes
                </span>
              </div>

              <div className="bg-white border rounded-xl p-4 shadow-sm space-y-4">
                
                {/* Simulated calendar list */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Selecciona el día</label>
                  <div className="flex gap-2 overflow-x-auto pb-1.5">
                    {['2026-05-26', '2026-05-27', '2026-05-28', '2026-05-29', '2026-05-30', '2026-05-31'].map((it) => {
                      const active = selectedCalendarDate === it;
                      const dateObj = new Date(it + 'T00:00:00');
                      return (
                        <button
                          key={it}
                          onClick={() => setSelectedCalendarDate(it)}
                          className={`p-2 rounded-lg text-center border shrink-0 min-w-12 transition-all ${
                            active 
                              ? 'bg-brand-blue text-white border-brand-blue shadow-2xs' 
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          <p className="text-[9px] uppercase font-bold opacity-75">
                            {dateObj.toLocaleDateString('es-ES', { weekday: 'short' })}
                          </p>
                          <p className="text-xs font-bold">{dateObj.getDate()}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="h-px bg-slate-150"></div>

                {/* Slots already loaded */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-700">Bloques Libres para el {selectedCalendarDate}</h4>
                  
                  <div className="flex flex-wrap gap-1.5">
                    {tutorProfile?.availability[selectedCalendarDate]?.map((hour) => (
                      <span 
                        key={hour}
                        className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50/80 text-brand-blue border border-blue-200 font-mono font-bold text-xs rounded-lg"
                      >
                        <span>{hour} hs</span>
                        <button 
                          onClick={() => handleRemoveSlotFromDate(hour)}
                          className="text-red-600 hover:text-red-900 focus:outline-none"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}

                    {(!tutorProfile?.availability[selectedCalendarDate] || tutorProfile.availability[selectedCalendarDate].length === 0) && (
                      <p className="text-xs text-slate-400 py-2">No tienes horas agregadas para este día de la semana.</p>
                    )}
                  </div>
                </div>

                {/* Add new slots form */}
                <div className="bg-slate-50/70 p-3 rounded-xl border space-y-3">
                  <h5 className="text-[10px] font-bold text-slate-600 uppercase">Agregar nuevo Bloque Horario</h5>
                  
                  <div className="flex gap-2.5">
                    <select
                      value={newSlotInput}
                      onChange={(e) => setNewSlotInput(e.target.value)}
                      className="flex-1 bg-white border rounded-lg p-1.5 text-xs text-slate-800 font-mono focus:outline-none"
                    >
                      {['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'].map((h) => (
                        <option key={h} value={h}>{h} hs</option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleAddSlotToDate}
                      className="px-4 py-1.5 bg-brand-blue hover:bg-brand-blue-dark text-white rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Plus size={14} />
                      <span>Agregar hora</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="repeat-chk"
                      checked={repeatWeeklyFlag}
                      onChange={(e) => setRepeatWeeklyFlag(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-brand-blue focus:ring-blue-500"
                    />
                    <label htmlFor="repeat-chk" className="text-[10px] text-slate-500 font-medium">Repetir semanalmente estas horas para futuros meses</label>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    alert('¡Calendario guardado con éxito!');
                    setCurrentView('dashboard');
                  }}
                  className="w-full py-2.5 bg-brand-success hover:bg-green-700 text-white font-bold text-xs rounded-xl text-center shadow-xs"
                >
                  Guardar disponibilidad
                </button>

              </div>
            </motion.div>
          )}

          {/* 3. LIST OF LECTURES / SESSIONS */}
          {currentView === 'sesiones' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold text-slate-800">Mis Tutorías Dictadas</h2>
                <span className="text-[9px] bg-slate-100 px-2 py-0.5 rounded font-mono font-bold">
                  {currentTutorSessions.length} clases
                </span>
              </div>

              <div className="space-y-2.5">
                {currentTutorSessions.map((s) => (
                  <div key={s.id} className="bg-white border rounded-xl p-3.5 shadow-2xs space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-bold bg-blue-50 text-brand-blue px-2 py-0.5 rounded">
                          {s.subject}
                        </span>
                        <h4 className="font-bold text-xs text-slate-850">Estudiante: {s.studentName}</h4>
                        <p className="text-[9px] text-slate-400">{s.studentEmail}</p>
                      </div>

                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                        s.status === 'confirmada' ? 'bg-blue-50 text-brand-blue' :
                        s.status === 'completada' ? 'bg-green-50 text-brand-success' :
                        s.status === 'pendiente' ? 'bg-amber-50 text-amber-700' :
                        'bg-slate-50 text-slate-500'
                      }`}>
                        {s.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border">
                      <div className="flex items-center gap-1">
                        <Calendar size={11} />
                        <span>{s.date}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={11} />
                        <span>{s.time} hs ({s.modality})</span>
                      </div>
                    </div>

                    {s.status === 'confirmada' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            s.status = 'completada';
                            alert('La tutoría se marcó como COMPLETADA de manera simulada.');
                            setCurrentView('dashboard');
                          }}
                          className="flex-1 py-1 px-3 border border-slate-200 text-slate-500 text-[10px] rounded"
                        >
                          Simular Fin
                        </button>
                        <a
                          href={s.meetLink}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 py-1 px-3 bg-brand-blue text-white font-bold text-[10px] rounded text-center"
                        >
                          Iniciar Videoconferencia (Meet)
                        </a>
                      </div>
                    )}
                  </div>
                ))}

                {currentTutorSessions.length === 0 && (
                  <div className="bg-white border rounded-xl p-8 text-center text-xs text-slate-400">
                    No has dictado clases aún en esta cuenta.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* 4. PROFILE WRAPPER FORM */}
          {currentView === 'perfil' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <h2 className="text-base font-bold text-slate-800">Mi Perfil Profesional</h2>

              <form onSubmit={handleSaveProfileForm} className="bg-white border rounded-xl p-4 shadow-sm space-y-4">
                
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Nombre Completo</label>
                  <input
                    type="text"
                    required
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    className="w-full bg-slate-50 border p-2 text-xs rounded-lg"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Tarifa por Hora (COP)</label>
                  <input
                    type="number"
                    required
                    value={editedPrice}
                    onChange={(e) => setEditedPrice(e.target.value)}
                    className="w-full bg-slate-50 border p-2 text-xs rounded-lg font-mono font-bold text-brand-blue"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Formato de clases</label>
                  <select
                    value={editedModality}
                    onChange={(e: any) => setEditedModality(e.target.value)}
                    className="w-full bg-slate-50 border p-2 text-xs rounded-lg"
                  >
                    <option value="virtual">Virtual</option>
                    <option value="presencial">Presencial</option>
                    <option value="ambas">Ambas modalidades</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Asignaturas que dictas (Asociar materias)</label>
                  <div className="grid grid-cols-2 gap-1 bg-slate-50 p-2.5 rounded-lg border max-h-40 overflow-y-auto">
                    {DISPONIBLES_MATERIAS.map(m => {
                      const selected = editedSubjects.includes(m);
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => handleToggleSubjectSelector(m)}
                          className={`text-left text-[10px] font-medium p-1 rounded ${
                            selected ? 'bg-blue-100 text-brand-blue font-bold' : 'text-slate-600 hover:bg-slate-200/50'
                          }`}
                        >
                          {selected ? '✓ ' : '+ '} {m}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono">Descripción de perfil</label>
                  <textarea
                    required
                    value={editedDesc}
                    onChange={(e) => setEditedDesc(e.target.value)}
                    className="w-full bg-slate-50 border p-2 text-xs rounded-lg min-h-24 text-slate-700 leading-relaxed font-normal"
                    placeholder="Escribe tu trayectoria, pedagogía y experiencia..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-brand-blue hover:bg-brand-blue-dark text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
                >
                  Guardar Perfil del Tutor
                </button>
              </form>
            </motion.div>
          )}

          {/* 5. INCOME STATS SCREEN */}
          {currentView === 'ingresos' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <h2 className="text-base font-bold text-slate-800">Historial de Ganancias</h2>

              <div className="bg-white border rounded-xl p-4 shadow-sm space-y-4">
                
                {/* Financial overview */}
                <div className="space-y-2 border-b pb-3 border-slate-150">
                  <div className="flex justify-between text-xs font-semibold text-slate-500">
                    <span>Monto bruto reservado:</span>
                    <span className="text-slate-800">${financialEarnings.totalCalculated.toLocaleString()} COP</span>
                  </div>
                  <div className="flex justify-between text-xs font-semibold text-slate-500">
                    <span>Comisiones retenidas ({commissionPercentage}%):</span>
                    <span className="text-brand-danger">-${financialEarnings.taxedCommissions.toLocaleString()} COP</span>
                  </div>
                  <div className="h-px bg-slate-100 my-1"></div>
                  <div className="flex justify-between font-bold text-sm text-slate-800">
                    <span>Ingresos Netos Totales:</span>
                    <span className="text-brand-success">${financialEarnings.netEarnings.toLocaleString()} COP</span>
                  </div>
                </div>

                {/* Listing historic items */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-700">Comprobantes por sesión</h4>
                  
                  {currentTutorSessions.filter(s => s.status === 'completada' || s.status === 'confirmada').map((s) => (
                    <div key={s.id} className="bg-slate-50/70 border rounded-lg p-2.5 text-xs flex justify-between items-center">
                      <div>
                        <h5 className="font-bold text-slate-800">{s.subject}</h5>
                        <p className="text-[10px] text-slate-400">{s.date} - Alumno: {s.studentName}</p>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-brand-success">
                          +${(s.price - s.commission).toLocaleString()} COP
                        </span>
                        <p className="text-[9px] text-slate-400">Plataforma restó: (${s.commission.toLocaleString()})</p>
                      </div>
                    </div>
                  ))}

                  {currentTutorSessions.filter(s => s.status === 'completada' || s.status === 'confirmada').length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-4">No tienes transacciones registradas de clases dictadas.</p>
                  )}
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Persistent Bottom Navigation for Tutor View styling */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200/80 px-4 py-2 shrink-0 z-20 shadow-md">
        <div className="max-w-xl mx-auto w-full flex items-center justify-between">
          <button
            onClick={() => setCurrentView('dashboard')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 ${
              currentView === 'dashboard' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <Briefcase size={18} />
            <span className="text-[9px] font-bold">Inicio</span>
          </button>

          <button
            onClick={() => setCurrentView('calendar')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 ${
              currentView === 'calendar' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <Calendar size={18} />
            <span className="text-[9px] font-bold">Calendario</span>
          </button>

          <button
            onClick={() => setCurrentView('sesiones')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 ${
              currentView === 'sesiones' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <Video size={18} />
            <span className="text-[9px] font-bold">Mis Clases</span>
          </button>

          <button
            onClick={() => setCurrentView('ingresos')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 ${
              currentView === 'ingresos' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <DollarSign size={18} />
            <span className="text-[9px] font-bold">Ingresos</span>
          </button>

          <button
            onClick={() => setCurrentView('perfil')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 ${
              currentView === 'perfil' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <User size={18} />
            <span className="text-[9px] font-bold">Perfil</span>
          </button>
        </div>
      </div>

    </div>
  );
}
