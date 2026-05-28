import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Calendar, Clock, Star, MapPin, Globe, CreditCard, 
  User, CheckCircle, Bell, ArrowLeft, Send, Sparkles, AlertCircle,
  Video, DollarSign, BookOpen, ThumbsUp, Trash2
} from 'lucide-react';
import { TutorProfile, TutoringSession, AppNotification } from '../types';
import { DISPONIBLES_MATERIAS, getRandomAvatar } from '../data';

interface RoleStudentProps {
  tutors: TutorProfile[];
  sessions: TutoringSession[];
  notifications: AppNotification[];
  commissionPercentage: number;
  studentUser: { name: string; email: string; institution: string } | null;
  onBookSession: (session: Omit<TutoringSession, 'id' | 'createdAt' | 'expiresAt' | 'meetLink'>) => void;
  onAddReview: (tutorId: string, rating: number, comment: string) => void;
  onMarkNotificationRead: (id: string) => void;
  onTriggerDemandSearch: (subject: string, onSuccess: (tutorId: string) => void) => void;
}

export default function RoleStudent({
  tutors,
  sessions,
  notifications,
  commissionPercentage,
  studentUser,
  onBookSession,
  onAddReview,
  onMarkNotificationRead,
  onTriggerDemandSearch
}: RoleStudentProps) {
  // Navigation states
  const [currentView, setCurrentView] = useState<'dashboard' | 'search' | 'profile' | 'book' | 'demand' | 'payment' | 'sessions' | 'notifications'>('dashboard');
  
  // Selected state
  const [selectedTutorId, setSelectedTutorId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [selectedModality, setSelectedModality] = useState<'virtual' | 'presencial'>('virtual');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  
  // Under demand
  const [demandSubject, setDemandSubject] = useState<string>(DISPONIBLES_MATERIAS[0]);
  const [demandMatching, setDemandMatching] = useState<boolean>(false);
  const [demandMatchedTutor, setDemandMatchedTutor] = useState<TutorProfile | null>(null);

  // Search filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterModality, setFilterModality] = useState('');
  const [filterMinRating, setFilterMinRating] = useState<number>(0);
  const [filterMaxPrice, setFilterMaxPrice] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  // Payment simulated form
  const [cardNum, setCardNum] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [paymentFinished, setPaymentFinished] = useState(false);
  const [pendingSessionToPay, setPendingSessionToPay] = useState<any | null>(null);

  // Rating state
  const [ratingSessionId, setRatingSessionId] = useState<string | null>(null);
  const [ratingScore, setRatingScore] = useState<number>(5);
  const [ratingComment, setRatingComment] = useState('');

  // Tab state inside student tutoring list
  const [sessionsTab, setSessionsTab] = useState<'Upcoming' | 'Active' | 'History'>('Upcoming');

  const selectedTutor = useMemo(() => {
    return tutors.find(t => t.id === selectedTutorId) || null;
  }, [tutors, selectedTutorId]);

  const approvedTutors = useMemo(() => {
    return tutors.filter(t => t.isApproved);
  }, [tutors]);

  // Filtered tutors list
  const filteredTutors = useMemo(() => {
    return approvedTutors.filter(t => {
      const matchSearch = searchTerm === '' || 
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        t.subjects.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchSubject = filterSubject === '' || t.subjects.includes(filterSubject);
      const matchModality = filterModality === '' || t.modality === 'ambas' || t.modality === filterModality;
      const matchRating = t.rating >= filterMinRating;
      const matchPrice = filterMaxPrice === '' || t.pricePerHour <= parseInt(filterMaxPrice);
      return matchSearch && matchSubject && matchModality && matchRating && matchPrice;
    });
  }, [approvedTutors, searchTerm, filterSubject, filterModality, filterMinRating, filterMaxPrice]);

  // Unread notifications for student
  const studentNotificationsInbox = useMemo(() => {
    return notifications.filter(n => n.userId === 'student');
  }, [notifications]);

  const unreadNotifCount = useMemo(() => {
    return studentNotificationsInbox.filter(n => !n.read).length;
  }, [studentNotificationsInbox]);

  // Student specific sessions
  const studentSessions = useMemo(() => {
    return sessions.filter(s => s.studentEmail === (studentUser?.email || 'alejandro@cul.edu.co'));
  }, [sessions, studentUser]);

  // Handle Booking Confirmation sequence
  const handleInitiatePayment = () => {
    if (!selectedTutor || !selectedDate || !selectedTime || !selectedSubject) return;
    
    const price = selectedTutor.pricePerHour;
    const commission = Math.round(price * (commissionPercentage / 100));
    
    setPendingSessionToPay({
      studentId: 'stud-alejandro',
      studentName: studentUser?.name || 'Alejandro Gutiérres',
      studentEmail: studentUser?.email || 'alejandro@cul.edu.co',
      tutorId: selectedTutor.id,
      tutorName: selectedTutor.name,
      subject: selectedSubject,
      date: selectedDate,
      time: selectedTime,
      price: price,
      commission: commission,
      modality: selectedModality,
      status: 'pendiente',
      isUnderDemand: false,
      rated: false
    });
    setPaymentFinished(false);
    setCurrentView('payment');
  };

  const processPaymentExec = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNum || !cardExpiry || !cardCVV) return;
    
    setPaymentFinished(true);
    setTimeout(() => {
      if (pendingSessionToPay) {
        onBookSession({
          ...pendingSessionToPay,
          status: 'confirmada' // Al pagar queda confirmada
        });
      }
      setPendingSessionToPay(null);
      setCurrentView('sessions');
    }, 1800);
  };

  // Trigger Under Demand Session MATCH
  const handleUnderDemandSubmit = () => {
    setDemandMatching(true);
    setDemandMatchedTutor(null);
    onTriggerDemandSearch(demandSubject, (tutorId) => {
      const match = tutors.find(t => t.id === tutorId);
      if (match) {
        setDemandMatchedTutor(match);
        setDemandMatching(false);

        // Prepare automatic simulated payment details for under demand
        setPendingSessionToPay({
          studentId: 'stud-alejandro',
          studentName: studentUser?.name || 'Alejandro Gutiérres',
          studentEmail: studentUser?.email || 'alejandro@cul.edu.co',
          tutorId: match.id,
          tutorName: match.name,
          subject: demandSubject,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          price: match.pricePerHour,
          commission: Math.round(match.pricePerHour * (commissionPercentage / 100)),
          modality: 'virtual',
          status: 'confirmada',
          isUnderDemand: true,
          rated: false
        });
      }
    });
  };

  // Submit Tutor Review Form
  const handleSubmitReview = () => {
    if (!ratingSessionId) return;
    const session = studentSessions.find(s => s.id === ratingSessionId);
    if (session) {
      onAddReview(session.tutorId, ratingScore, ratingComment || 'Excelente tutoría académica. Muy recomendado.');
      session.rated = true; // Mutar localmente estado de calificado
    }
    setRatingSessionId(null);
    setRatingScore(5);
    setRatingComment('');
    setCurrentView('sessions');
  };

  return (
    <div className="flex flex-col h-full bg-[#F0F4F8] text-slate-800 font-sans">
      
      {/* Dynamic Header */}
      <div className="bg-[#1565C0] text-white px-4 py-3 pb-4 flex items-center justify-between shadow-sm shrink-0 rounded-b-2xl">
        <div className="flex items-center gap-2">
          {currentView !== 'dashboard' && (
            <button 
              onClick={() => {
                if (currentView === 'book') setCurrentView('profile');
                else if (currentView === 'profile') setCurrentView('search');
                else if (currentView === 'payment') setCurrentView('book');
                else setCurrentView('dashboard');
              }}
              className="p-1 hover:bg-white/15 rounded-full transition-colors focus:outline-none"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div>
            <h1 className="text-base font-extrabold tracking-tight font-display">TutoresOn-Line</h1>
            <p className="text-[9px] opacity-75 font-mono">ESTUDIANTE PANEL</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button 
            onClick={() => setCurrentView('notifications')}
            className="relative p-1.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all focus:outline-none"
          >
            <Bell size={15} />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-[8px] font-bold text-white h-3.5 w-3.5 rounded-full flex items-center justify-center animate-pulse">
                {unreadNotifCount}
              </span>
            )}
          </button>
          <div className="flex items-center gap-1.5">
            <div className="h-7 w-7 rounded-lg bg-white text-[#1565C0] flex items-center justify-center font-extrabold text-xs shadow-xs">
              {studentUser?.name ? studentUser.name.charAt(0) : 'A'}
            </div>
          </div>
        </div>
      </div>

      {/* Main viewport Container */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 pb-20">
        <AnimatePresence mode="wait">
          
          {/* 1. DASHBOARD VIEW */}
          {currentView === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Saludo Banner (Main Hero Bento) */}
              <div className="bg-[#1565C0] text-white rounded-[28px] p-5 shadow-md relative overflow-hidden flex flex-col justify-between">
                <div className="absolute right-[-20px] bottom-[-20px] opacity-10">
                  <Sparkles size={140} />
                </div>
                <div className="relative z-10 space-y-4">
                  <div>
                    <span className="px-2.5 py-0.5 bg-white/20 rounded-full text-[9px] font-bold uppercase tracking-wider mb-2.5 inline-block">
                      Excelencia Académica
                    </span>
                    <h2 className="text-xl font-bold font-display tracking-tight leading-tight">
                      ¡Hola, {studentUser?.name ? studentUser.name.split(' ')[0] : 'Alejandro'}!
                    </h2>
                    <p className="text-[11px] text-white/80 mt-1 leading-normal">
                      ¿Qué materia deseas reforzar hoy con la red de asesores?
                    </p>
                  </div>
                  
                  <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-ping"></span>
                    <span className="text-[9px] font-mono font-bold tracking-tight text-white/90">
                      Tasa de comisión activa: {commissionPercentage}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Actions Grid (Bento Boxes) */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setFilterSubject('');
                    setCurrentView('search');
                  }}
                  className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm flex flex-col items-start gap-3 hover:border-[#1565C0]/40 hover:shadow transition-all text-left"
                >
                  <div className="p-2.5 bg-blue-50 text-[#1565C0] rounded-xl">
                    <Search size={18} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-xs text-slate-800 tracking-tight font-display">Agendar Tutor</h3>
                    <p className="text-[10px] text-slate-400 leading-tight mt-0.5">Encuentra filtros y clases</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setCurrentView('demand');
                  }}
                  className="bg-white p-4 rounded-[24px] border border-slate-100 shadow-sm flex flex-col items-start gap-3 hover:border-emerald-300 hover:shadow transition-all text-left"
                >
                  <div className="p-2.5 bg-emerald-50 text-[#2E7D32] rounded-xl animate-pulse">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-xs text-slate-800 tracking-tight font-display">Tutoría Exprés</h3>
                    <p className="text-[10px] text-slate-400 leading-tight mt-0.5">Clases bajo demanda hoy</p>
                  </div>
                </button>
              </div>

              {/* Próximas Tutorías Resumen (Bento Container) */}
              <div className="bg-white rounded-[24px] p-4 shadow-sm border border-slate-100 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Mis Clases Próximas</h3>
                  <button 
                    onClick={() => {
                      setSessionsTab('Upcoming');
                      setCurrentView('sessions');
                    }}
                    className="text-[10px] font-bold text-[#1565C0] hover:underline"
                  >
                    Ver todas
                  </button>
                </div>

                {studentSessions.filter(s => s.status === 'confirmada' || s.status === 'pendiente').slice(0, 1).map((s) => (
                  <div key={s.id} className="bg-[#F0F4F8] border border-slate-200/40 rounded-2xl p-3 flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[9px] font-extrabold px-2 py-0.5 bg-white text-[#1565C0] rounded-lg border border-slate-100 shadow-2xs">
                          {s.subject}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono capitalize">{s.modality}</span>
                      </div>
                      <h4 className="font-bold text-xs text-slate-800">{s.tutorName}</h4>
                      <div className="flex items-center gap-3 text-[10px] text-slate-500 font-medium">
                        <div className="flex items-center gap-0.5">
                          <Calendar size={11} className="text-slate-450" />
                          <span>{s.date}</span>
                        </div>
                        <div className="flex items-center gap-0.5">
                          <Clock size={11} className="text-slate-455" />
                          <span>{s.time}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      {s.status === 'confirmada' && (
                        <a 
                          href={s.meetLink}
                          target="_blank" 
                          rel="noreferrer"
                          className="px-3 py-1.5 bg-[#1565C0] hover:bg-[#1565C0]/90 text-white text-[10px] font-bold rounded-xl shadow-xs flex items-center gap-1 transition-transform transform active:scale-95"
                        >
                          <Video size={11} />
                          <span>Unirse</span>
                        </a>
                      )}
                      {s.status === 'pendiente' && (
                        <span className="text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-200 px-2 py-1 rounded-lg">
                          Pendiente
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {studentSessions.filter(s => s.status === 'confirmada' || s.status === 'pendiente').length === 0 && (
                  <div className="border border-dashed border-slate-200 rounded-xl p-5 text-center">
                    <p className="text-slate-400 text-[11px]">No tienes videoclases para hoy</p>
                    <button
                      onClick={() => setCurrentView('search')}
                      className="mt-1.5 text-[10px] text-[#1565C0] font-bold hover:underline"
                    >
                      Reservar una tutoría
                    </button>
                  </div>
                )}
              </div>

              {/* Categorías Rápidas Bento Block */}
              <div className="bg-white rounded-[24px] p-4 shadow-sm border border-slate-100 space-y-2.5">
                <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Líneas de Estudio</h3>
                <div className="flex flex-wrap gap-1.5">
                  {['Cálculo', 'Programación', 'Física', 'Álgebra'].map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setFilterSubject(c);
                        setCurrentView('search');
                      }}
                      className="px-2.5 py-1 bg-slate-50 border border-slate-200/50 text-[10px] text-slate-600 font-bold rounded-lg hover:bg-[#1565C0] hover:text-white hover:border-transparent transition-all"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tutores Recientes (Horizontal Bento Block) */}
              <div className="bg-white rounded-[24px] p-4 shadow-sm border border-slate-100 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Especialistas Disponibles</h3>
                  <button 
                    onClick={() => setCurrentView('search')}
                    className="text-[10px] font-bold text-[#1565C0] hover:underline"
                  >
                    Ver panel
                  </button>
                </div>
                
                <div className="flex gap-2.5 overflow-x-auto pb-1 snap-x scrollbar-none">
                  {approvedTutors.slice(0, 3).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSelectedTutorId(t.id);
                        setCurrentView('profile');
                      }}
                      className="bg-slate-50 border border-slate-100 rounded-2xl p-2.5 w-[100px] shrink-0 text-center space-y-1.5 snap-start hover:border-[#1565C0]/30 transition-all"
                    >
                      <img 
                        src={t.avatarUrl} 
                        alt={t.name} 
                        className="h-8.5 w-8.5 rounded-full mx-auto object-cover ring-2 ring-white shadow-xs"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <h4 className="font-bold text-[10px] text-slate-800 line-clamp-1">{t.name.split(' ')[0]}</h4>
                        <div className="flex items-center justify-center text-[9px] text-amber-500 font-extrabold">
                          <Star size={9} className="fill-current" />
                          <span className="ml-0.5">{t.rating || 'N/A'}</span>
                        </div>
                      </div>
                      <div className="text-[8px] font-extrabold text-[#1565C0] bg-blue-50/70 border border-blue-100/30 py-0.5 rounded-lg line-clamp-1">
                        {t.subjects[0]}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

            </motion.div>
          )}

          {/* 2. SEARCH TUTORS VIEW */}
          {currentView === 'search' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-800">Encuentra tu Tutor</h2>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all ${
                    showFilters || filterSubject || filterModality || filterMinRating > 0 || filterMaxPrice
                      ? 'bg-blue-50 text-brand-blue border-blue-200'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {showFilters ? 'Ocultar Filtros' : 'Filtros Avanzados'}
                </button>
              </div>

              {/* Search bar */}
              <div className="relative">
                <Search className="absolute left-3 top-3 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Buscar por materia (ej. Cálculo, Python)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Filters Drawer / Form */}
              {showFilters && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Materia</label>
                      <select
                        value={filterSubject}
                        onChange={(e) => setFilterSubject(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-1.5 focus:outline-none"
                      >
                        <option value="">Todas</option>
                        {DISPONIBLES_MATERIAS.map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Modalidad</label>
                      <select
                        value={filterModality}
                        onChange={(e) => setFilterModality(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-1.5 focus:outline-none"
                      >
                        <option value="">Todas</option>
                        <option value="virtual">Virtual</option>
                        <option value="presencial">Presencial</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Calificación Mínima</label>
                      <div className="flex gap-1.5">
                        {[0, 4, 4.5, 4.8].map((stars) => (
                          <button
                            key={stars}
                            type="button"
                            onClick={() => setFilterMinRating(stars)}
                            className={`flex-1 py-1 text-[10px] font-bold border rounded-md transition-colors ${
                              filterMinRating === stars 
                                ? 'bg-amber-100 text-amber-700 border-amber-300' 
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {stars === 0 ? 'Cualco' : `⭐ ${stars}+`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Precio Máximo ($ COP/h)</label>
                      <input
                        type="number"
                        placeholder="Ej. 35000"
                        value={filterMaxPrice}
                        onChange={(e) => setFilterMaxPrice(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-1.5 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setFilterSubject('');
                        setFilterModality('');
                        setFilterMinRating(0);
                        setFilterMaxPrice('');
                        setSearchTerm('');
                      }}
                      className="px-3 py-1 text-[10px] font-semibold text-slate-500 hover:text-slate-800"
                    >
                      Limpiar todo
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Tutors Cards List */}
              <div className="space-y-3">
                {filteredTutors.map((t) => (
                  <div 
                    key={t.id}
                    className="bg-white border border-slate-100 rounded-xl p-3.5 shadow-2xs hover:shadow-xs transition-shadow flex gap-3.5"
                  >
                    <img 
                      src={t.avatarUrl}
                      alt={t.name}
                      className="h-14 w-14 rounded-full object-cover shrink-0 bg-slate-100 ring-2 ring-slate-100/50"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-xs text-slate-800">{t.name}</h3>
                        <span className="text-[11px] font-bold text-brand-blue">
                          ${t.pricePerHour.toLocaleString()} COP/h
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[10px] text-slate-500">
                        <span className="font-medium">{t.education}</span>
                      </div>

                      <div className="flex flex-wrap gap-1 mt-1">
                        {t.subjects.map((sub) => (
                          <span key={sub} className="text-[9px] font-semibold bg-blue-50 text-brand-blue px-2 py-0.5 rounded">
                            {sub}
                          </span>
                        ))}
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                          t.modality === 'virtual' ? 'bg-cyan-50 text-cyan-700' :
                          t.modality === 'presencial' ? 'bg-orange-50 text-orange-700' :
                          'bg-purple-50 text-purple-700'
                        }`}>
                          {t.modality === 'virtual' ? 'Virtual' : t.modality === 'presencial' ? 'Presencial' : 'Híbrida'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100/80 mt-1">
                        <div className="flex items-center gap-0.5 text-amber-500 text-[10px] font-bold">
                          <Star size={11} className="fill-current" />
                          <span>{t.rating || 'S/Q'}</span>
                          <span className="text-slate-400 font-normal">({t.reviews.length} reseñas)</span>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedTutorId(t.id);
                            setCurrentView('profile');
                          }}
                          className="bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold text-[10px] px-3.5 py-1.5 rounded-lg transition-colors"
                        >
                          Ver Perfil
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredTutors.length === 0 && (
                  <div className="bg-white border rounded-xl p-8 text-center space-y-1">
                    <AlertCircle className="mx-auto text-slate-400" size={24} />
                    <h4 className="font-bold text-xs text-slate-700">No encontramos resultados</h4>
                    <p className="text-[11px] text-slate-400">Intenta remover filtros o usar otra palabra clave.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* 3. TUTOR PROFILE VIEW */}
          {currentView === 'profile' && selectedTutor && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="bg-white border border-slate-150 rounded-2xl p-4 shadow-sm space-y-4">
                <div className="flex gap-4 items-start">
                  <img 
                    src={selectedTutor.avatarUrl} 
                    alt={selectedTutor.name} 
                    className="h-16 w-16 rounded-full object-cover ring-4 ring-blue-50 bg-slate-100"
                    referrerPolicy="no-referrer"
                  />
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-slate-800">{selectedTutor.name}</h2>
                    <p className="text-[11px] text-slate-500 font-medium">{selectedTutor.education}</p>
                    <div className="flex items-center gap-1 text-amber-500 font-bold text-xs">
                      <Star size={12} className="fill-current" />
                      <span>{selectedTutor.rating || 'N/A'}</span>
                      <span className="text-slate-400 font-normal">({selectedTutor.reviews.length} reseñas aprobadas)</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 bg-slate-50/80 p-3 rounded-xl border border-slate-100">
                  <div className="space-y-0.5">
                    <p className="text-[9px] text-slate-400 font-bold">Precio por Hora</p>
                    <p className="text-xs font-bold text-brand-blue">${selectedTutor.pricePerHour.toLocaleString()} COP</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[9px] text-slate-400 font-bold">Modalidad de Clases</p>
                    <span className="text-xs font-semibold capitalize text-slate-700">{selectedTutor.modality}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-600">Sobre mí</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{selectedTutor.description}</p>
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-600">Materias de interés</h4>
                  <div className="flex flex-wrap gap-1">
                    {selectedTutor.subjects.map(s => (
                      <span key={s} className="text-[10px] font-bold bg-blue-50 text-brand-blue px-2.5 py-1 rounded-md border border-blue-100">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => {
                      setSelectedSubject(selectedTutor.subjects[0]);
                      const dates = Object.keys(selectedTutor.availability);
                      if (dates.length > 0) {
                        setSelectedDate(dates[0]);
                        const hours = selectedTutor.availability[dates[0]];
                        if (hours.length > 0) {
                          setSelectedTime(hours[0]);
                        }
                      }
                      setCurrentView('book');
                    }}
                    className="w-full bg-brand-blue hover:bg-brand-blue-dark text-white font-semibold text-xs py-2.5 rounded-xl transition-colors text-center flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Calendar size={13} />
                    <span>Reservar Sesión</span>
                  </button>

                  <button
                    onClick={() => {
                      setDemandSubject(selectedTutor.subjects[0]);
                      setCurrentView('demand');
                    }}
                    className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold text-xs py-2.5 rounded-xl transition-colors text-center flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Sparkles size={13} />
                    <span>Clase Inmediata</span>
                  </button>
                </div>
              </div>

              {/* Reviews Section */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider px-1">Comentarios de Alumnos</h3>
                <div className="space-y-2">
                  {selectedTutor.reviews.length === 0 ? (
                    <div className="bg-white/80 rounded-xl p-4 text-center border text-xs text-slate-400">
                      Este tutor aún no cuenta con reseñas de alumnos. ¡Sé el primero en calificarlo!
                    </div>
                  ) : (
                    selectedTutor.reviews.map((r) => (
                      <div key={r.id} className="bg-white border rounded-xl p-3 shadow-3xs space-y-1.5">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-xs text-slate-700">{r.studentName}</h4>
                          <span className="text-[9px] text-slate-400">{r.date}</span>
                        </div>
                        <div className="flex text-amber-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              size={10} 
                              className={i < Math.round(r.rating) ? "fill-current" : "text-slate-200"} 
                            />
                          ))}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-relaxed font-normal">"{r.comment}"</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* 4. BOOK SCHEDULE VIEW */}
          {currentView === 'book' && selectedTutor && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <h2 className="text-base font-bold text-slate-800">Programar Tutoría</h2>
              
              <div className="bg-white border rounded-xl p-4 shadow-sm space-y-4">
                
                {/* Subject picker */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">1. Selecciona Materia</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {selectedTutor.subjects.map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSelectedSubject(s)}
                        className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-colors ${
                          selectedSubject === s 
                            ? 'bg-blue-50 text-brand-blue border-blue-300' 
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date Picker */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">2. Elige la Fecha disponible</label>
                  <div className="flex gap-2 overflow-x-auto pb-1.5">
                    {Object.keys(selectedTutor.availability).map(dateStr => (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => {
                          setSelectedDate(dateStr);
                          const slots = selectedTutor.availability[dateStr];
                          if (slots.length > 0) setSelectedTime(slots[0]);
                        }}
                        className={`px-3 py-2 rounded-lg text-center shrink-0 border transition-all ${
                          selectedDate === dateStr
                            ? 'bg-brand-blue text-white border-brand-blue shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <p className="text-[9px] uppercase font-bold opacity-80">
                          {new Date(dateStr + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'short' })}
                        </p>
                        <p className="text-xs font-bold">
                          {new Date(dateStr + 'T00:00:00').getDate()}
                        </p>
                      </button>
                    ))}

                    {Object.keys(selectedTutor.availability).length === 0 && (
                      <div className="w-full text-center text-xs text-slate-400 py-2">
                        No hay fechas cargadas por el tutor esta semana.
                      </div>
                    )}
                  </div>
                </div>

                {/* Hour Selection */}
                {selectedDate && (
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">3. Hora de inicio</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {selectedTutor.availability[selectedDate]?.map(hour => (
                        <button
                          key={hour}
                          type="button"
                          onClick={() => setSelectedTime(hour)}
                          className={`py-1.5 rounded-lg text-xs font-bold border text-center transition-all ${
                            selectedTime === hour
                              ? 'bg-blue-50 text-brand-blue border-blue-400 shadow-2xs'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          {hour}
                        </button>
                      ))}

                      {(!selectedTutor.availability[selectedDate] || selectedTutor.availability[selectedDate].length === 0) && (
                        <p className="col-span-4 text-center text-xs text-slate-400 py-1">Sin bloques horarios libres en esta fecha.</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Modality Slider */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">4. Formato de clase</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={selectedTutor.modality === 'presencial'}
                      onClick={() => setSelectedModality('virtual')}
                      className={`flex-1 py-1.5 font-bold rounded-lg text-[10px] border flex items-center justify-center gap-1 transition-all ${
                        selectedModality === 'virtual'
                          ? 'bg-blue-50 text-brand-blue border-blue-300'
                          : 'bg-slate-50 border-slate-200 text-slate-500 opacity-60'
                      }`}
                    >
                      <Globe size={11} />
                      <span>Virtual (Meet)</span>
                    </button>

                    <button
                      type="button"
                      disabled={selectedTutor.modality === 'virtual'}
                      onClick={() => setSelectedModality('presencial')}
                      className={`flex-1 py-1.5 font-bold rounded-lg text-[10px] border flex items-center justify-center gap-1 transition-all ${
                        selectedModality === 'presencial'
                          ? 'bg-blue-50 text-brand-blue border-blue-300'
                          : 'bg-slate-50 border-slate-200 text-slate-500 opacity-60'
                      }`}
                    >
                      <MapPin size={11} />
                      <span>Presencial</span>
                    </button>
                  </div>
                </div>

                {/* Price Summary Breakdown */}
                <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between pr-1">
                    <span className="text-slate-500">Valor Clase (1 hora):</span>
                    <span className="font-medium text-slate-800">${selectedTutor.pricePerHour.toLocaleString()} COP</span>
                  </div>
                  <div className="flex justify-between pr-1">
                    <span className="text-slate-500">Comisión de plataforma ({commissionPercentage}%):</span>
                    <span className="font-medium text-slate-800">${Math.round(selectedTutor.pricePerHour * (commissionPercentage / 100)).toLocaleString()} COP</span>
                  </div>
                  <div className="h-px bg-slate-200 my-1"></div>
                  <div className="flex justify-between pr-1 font-bold text-sm">
                    <span className="text-slate-800">Total a pagar:</span>
                    <span className="text-brand-blue">${Math.round(selectedTutor.pricePerHour * (1 + commissionPercentage / 100)).toLocaleString()} COP</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!selectedDate || !selectedTime || !selectedSubject}
                  onClick={handleInitiatePayment}
                  className="w-full py-2.5 bg-brand-blue hover:bg-brand-blue-dark disabled:bg-slate-300 disabled:text-slate-500 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors text-center uppercase tracking-wide flex items-center justify-center gap-1"
                >
                  <CreditCard size={13} />
                  <span>Confirmar y pagar</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 5. TOWARDS DEMAND VIEW */}
          {currentView === 'demand' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="bg-white border rounded-xl p-4 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-150">
                  <div className="p-2 bg-green-50 text-brand-success rounded-lg">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-800">Tutoría Express Bajo Demanda</h2>
                    <p className="text-[10px] text-slate-400">Asignación al primer tutor disponible disponible</p>
                  </div>
                </div>

                {!demandMatching && !demandMatchedTutor && (
                  <div className="space-y-4">
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Selecciona una materia y envía una solicitud inmediata a todos los tutores conectados en este momento. El primer tutor que responda tomará tu tutoría.
                    </p>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Materia Necesitada</label>
                      <select
                        value={demandSubject}
                        onChange={(e) => setDemandSubject(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-medium"
                      >
                        {DISPONIBLES_MATERIAS.map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleUnderDemandSubmit}
                      className="w-full py-3 bg-brand-success hover:bg-green-700 text-white font-bold text-xs rounded-xl transition-all shadow-sm uppercase tracking-wide"
                    >
                      Enviar solicitud ahora
                    </button>
                  </div>
                )}

                {demandMatching && (
                  <div className="flex flex-col items-center justify-center py-8 space-y-4 text-center">
                    <div className="relative">
                      <div className="h-12 w-12 rounded-full border-4 border-slate-100 border-t-green-600 animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center text-green-600 animate-pulse">
                        <Sparkles size={16} />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-xs text-slate-800">Conectando con tutores...</h4>
                      <p className="text-[10px] text-slate-400 w-64 leading-normal">Buscando profesores de {demandSubject} que estén "Disponibles Ahora". Por favor espera.</p>
                    </div>

                    <div className="px-4 py-1.5 text-[10px] bg-slate-100 rounded-full font-mono text-slate-500 select-none">
                      Tiempo estimado: ~5 segs
                    </div>
                  </div>
                )}

                {demandMatchedTutor && (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="space-y-4 text-center py-2"
                  >
                    <div className="relative inline-block">
                      <img 
                        src={demandMatchedTutor.avatarUrl} 
                        alt={demandMatchedTutor.name} 
                        className="h-14 w-14 rounded-full mx-auto object-cover ring-4 ring-green-100 bg-slate-100"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute bottom-0 right-0 h-4 w-4 bg-green-500 border-2 border-white rounded-full"></span>
                    </div>

                    <div className="space-y-1">
                      <span className="px-2.5 py-0.5 text-[9px] bg-green-50 border border-green-200 text-green-700 rounded-full font-bold uppercase">
                        ¡TUTOR ENCONTRADO!
                      </span>
                      <h4 className="font-bold text-sm text-slate-850">{demandMatchedTutor.name}</h4>
                      <p className="text-[10px] text-slate-400">{demandMatchedTutor.education}</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl mx-auto max-w-xs text-xs space-y-1">
                      <div className="flex justify-between font-medium">
                        <span className="text-slate-500">Tutoría Express:</span>
                        <span className="text-slate-800">{demandSubject}</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span className="text-slate-500">Hora:</span>
                        <span className="text-slate-800">Inmediata (Ahora)</span>
                      </div>
                      <div className="h-px bg-slate-200 my-1"></div>
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>Total tarifa:</span>
                        <span>${Math.round(demandMatchedTutor.pricePerHour * (1 + commissionPercentage / 100)).toLocaleString()} COP</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setDemandMatchedTutor(null);
                          setDemandMatching(false);
                          setCurrentView('dashboard');
                        }}
                        className="flex-1 py-1.5 border border-slate-200 text-slate-500 rounded-lg text-[10px] font-semibold"
                      >
                        Declinar
                      </button>
                      <button
                        onClick={() => {
                          setPaymentFinished(false);
                          setCurrentView('payment');
                        }}
                        className="flex-1 py-1.5 bg-green-600 text-white rounded-lg text-[10px] font-bold shadow-xs hover:bg-green-700"
                      >
                        Pagar e Iniciar
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* 6. PROCESS PAYMENT VIEW */}
          {currentView === 'payment' && pendingSessionToPay && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <h2 className="text-base font-bold text-slate-800">Pasarela de Pagos Completa</h2>

              {/* Transaction Summary Card */}
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white rounded-2xl p-4 shadow-md space-y-3 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 text-white/5 select-none font-bold text-4xl pr-2">
                  SECURE
                </div>
                <div className="border-b border-white/10 pb-2">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Resumen de transacción</p>
                  <h3 className="text-sm font-bold tracking-tight text-white">{pendingSessionToPay.subject} con {pendingSessionToPay.tutorName}</h3>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-300">
                  <div>
                    <span className="block text-slate-400 text-[8px] uppercase">Fecha</span>
                    <span className="font-semibold">{pendingSessionToPay.date}</span>
                  </div>
                  <div>
                    <span className="block text-slate-400 text-[8px] uppercase">Hora inicio</span>
                    <span className="font-semibold">{pendingSessionToPay.time} hs</span>
                  </div>
                  <div>
                    <span className="block text-slate-400 text-[8px] uppercase">Formato</span>
                    <span className="font-semibold capitalize">{pendingSessionToPay.modality}</span>
                  </div>
                  <div>
                    <span className="block text-slate-400 text-[8px] uppercase">Monto Total COP</span>
                    <span className="font-semibold text-green-400">${Math.round(pendingSessionToPay.price + pendingSessionToPay.commission).toLocaleString()} COP</span>
                  </div>
                </div>
              </div>

              {/* Form card */}
              <div className="bg-white border rounded-xl p-4 shadow-xs">
                {paymentFinished ? (
                  <div className="text-center py-6 space-y-3">
                    <motion.div
                      initial={{ scale: 0.5, rotate: -45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      className="mx-auto h-12 w-12 bg-green-50 text-brand-success rounded-full flex items-center justify-center ring-4 ring-green-100"
                    >
                      <CheckCircle size={30} />
                    </motion.div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-slate-800">¡Pago Procesado Exitosamente!</h4>
                      <p className="text-[10px] text-slate-400">Verificando fondos y vinculando con el tutor.</p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={processPaymentExec} className="space-y-3">
                    <h3 className="text-xs font-bold text-slate-600 uppercase flex items-center gap-1">
                      <CreditCard size={13} className="text-brand-blue" />
                      <span>Pago con Tarjeta Crédito/Débito</span>
                    </h3>

                    <div className="space-y-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Número de Tarjeta</label>
                        <input
                          type="text"
                          required
                          placeholder="4111 2222 3333 4444"
                          value={cardNum}
                          onChange={(e) => {
                            // Simple formatting of card numbers
                            const v = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                            const matches = v.match(/\d{4,16}/g);
                            const match = matches && matches[0] || '';
                            const parts = [];

                            for (let i=0, len=match.length; i<len; i+=4) {
                              parts.push(match.substring(i, i+4));
                            }

                            if (parts.length > 0) {
                              setCardNum(parts.join(' '));
                            } else {
                              setCardNum(v);
                            }
                          }}
                          maxLength={19}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Expira</label>
                          <input
                            type="text"
                            required
                            placeholder="MM/AA"
                            value={cardExpiry}
                            onChange={(e) => {
                              const v = e.target.value.replace(/[^0-9]/, '');
                              if (v.length === 2 && cardExpiry.length === 1) {
                                setCardExpiry(v + '/');
                              } else {
                                setCardExpiry(e.target.value);
                              }
                            }}
                            maxLength={5}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-0.5">CVV (Seguridad)</label>
                          <input
                            type="password"
                            required
                            placeholder="123"
                            value={cardCVV}
                            onChange={(e) => setCardCVV(e.target.value.replace(/[^0-9]/, ''))}
                            maxLength={3}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div className="text-[9px] text-slate-400 leading-snug flex items-center gap-1">
                        <CheckCircle size={10} className="text-green-500" />
                        <span>Encriptado 256 bits</span>
                      </div>
                      
                      <button
                        type="submit"
                        className="px-5 py-2 bg-brand-blue hover:bg-brand-blue-dark text-white font-bold text-[11px] rounded-lg shadow-sm"
                      >
                        Pagar Cop ${Math.round(pendingSessionToPay.price + pendingSessionToPay.commission).toLocaleString()}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          )}

          {/* 7. SESSIONS LIST VIEW */}
          {currentView === 'sessions' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold text-slate-800">Mis Tutorías</h2>
                <span className="text-[10px] bg-blue-100 text-brand-blue font-bold px-2 py-0.5 rounded-full">
                  {studentSessions.length} total
                </span>
              </div>

              {/* Tabs selector */}
              <div className="flex bg-slate-200/60 p-1 rounded-xl">
                {['Upcoming', 'Active', 'History'].map((t) => {
                  const label = t === 'Upcoming' ? 'Próximas' : t === 'Active' ? 'En Curso' : 'Historial';
                  const active = sessionsTab === t;
                  return (
                    <button
                      key={t}
                      onClick={() => setSessionsTab(t as any)}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        active 
                          ? 'bg-white text-slate-800 shadow-2xs' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* List of tutoring sessions filtered */}
              <div className="space-y-3">
                {(() => {
                  const filtered = studentSessions.filter(s => {
                    if (sessionsTab === 'Upcoming') return s.status === 'pendiente' || s.status === 'confirmada';
                    if (sessionsTab === 'Active') return s.status === 'en_curso';
                    return s.status === 'completada' || s.status === 'cancelada' || s.status === 'reembolsada';
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="bg-white/80 border border-slate-200/60 rounded-xl p-8 text-center text-xs text-slate-400">
                        {sessionsTab === 'Upcoming' && 'No tienes clases agendadas próximamente.'}
                        {sessionsTab === 'Active' && 'No tienes ninguna tutoría en curso en este momento.'}
                        {sessionsTab === 'History' && 'Tu historial de clases cursadas está vacío.'}
                      </div>
                    );
                  }

                  return filtered.map((s) => (
                    <div 
                      key={s.id} 
                      className="bg-white border rounded-xl p-3.5 shadow-2xs space-y-3 border-l-4"
                      style={{ 
                        borderLeftColor: s.status === 'confirmada' ? '#1565C0' : 
                                         s.status === 'pendiente' ? '#d97706' :
                                         s.status === 'en_curso' ? '#ea580c' :
                                         s.status === 'completada' ? '#2E7D32' : '#94a3b8'
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                              {s.subject}
                            </span>
                            <span className="text-[10px] text-slate-400">({s.modality})</span>
                          </div>
                          <h4 className="font-bold text-sm text-slate-800">{s.tutorName}</h4>
                        </div>

                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full capitalize ${
                          s.status === 'confirmada' ? 'bg-blue-50 text-brand-blue border border-blue-100' :
                          s.status === 'pendiente' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                          s.status === 'en_curso' ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                          s.status === 'completada' ? 'bg-green-50 text-brand-success border border-green-200' :
                          'bg-slate-50 text-slate-500 border border-slate-200'
                        }`}>
                          {s.status === 'confirmada' ? 'Confirmado' : 
                           s.status === 'pendiente' ? 'Pendiente' : 
                           s.status === 'en_curso' ? 'En Curso' : 
                           s.status === 'completada' ? 'Completada' : s.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-[10px] font-medium text-slate-500 py-1 bg-slate-50 px-2.5 rounded-lg border border-slate-100/60">
                        <div className="flex items-center gap-0.5">
                          <Calendar size={11} />
                          <span>{s.date}</span>
                        </div>
                        <div className="flex items-center gap-0.5">
                          <Clock size={11} />
                          <span>{s.time} hs</span>
                        </div>
                        <div className="ml-auto font-bold text-slate-600 border-l pl-3 border-slate-200">
                          COP ${(s.price + s.commission).toLocaleString()}
                        </div>
                      </div>

                      {/* Action buttons depending on state */}
                      <div className="flex justify-end gap-2 pt-1">
                        {s.status === 'confirmada' && (
                          <div className="flex gap-2 w-full">
                            <button
                              onClick={() => {
                                // Forzar simulated status change para demostración de juego de roles
                                s.status = 'en_curso';
                                setSessionsTab('Active');
                              }}
                              className="flex-1 py-1 px-3 border border-orange-200 hover:border-orange-300 text-orange-700 font-bold text-[10px] rounded-md transition-colors text-center"
                            >
                              Simular Inicio
                            </button>
                            <a 
                              href={s.meetLink}
                              target="_blank"
                              rel="noreferrer"
                              className="flex-1 py-1 px-3 bg-brand-blue hover:bg-brand-blue-dark text-white font-bold text-[10px] rounded-md shadow-2xs flex items-center justify-center gap-1"
                            >
                              <Video size={11} />
                              <span>Enlace Meet Google</span>
                            </a>
                          </div>
                        )}

                        {s.status === 'en_curso' && (
                          <div className="flex gap-2 w-full">
                            <button
                              onClick={() => {
                                s.status = 'completada';
                                setSessionsTab('History');
                              }}
                              className="flex-1 py-1 px-3 bg-brand-success hover:bg-green-700 text-white font-bold text-[10px] rounded-md text-center"
                            >
                              Simular Clase Terminada
                            </button>
                            <a 
                              href={s.meetLink}
                              target="_blank"
                              rel="noreferrer" 
                              className="px-3 py-1 bg-brand-blue text-white font-bold text-[10px] rounded-md flex items-center gap-0.5"
                            >
                              <Video size={11} />
                              <span>Entrar</span>
                            </a>
                          </div>
                        )}

                        {s.status === 'completada' && !s.rated && (
                          <button
                            onClick={() => {
                              setRatingSessionId(s.id);
                              setCurrentView('rate_tutor' as any);
                            }}
                            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] py-1.5 px-3 rounded-lg flex items-center justify-center gap-1 shadow-2xs"
                          >
                            <Star size={11} className="fill-current" />
                            <span>Calificar y Reseñar Tutor</span>
                          </button>
                        )}

                        {s.status === 'completada' && s.rated && (
                          <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1 bg-slate-100 py-1 px-2.5 rounded-md">
                            <CheckCircle size={10} className="text-green-500" />
                            <span>Ya Calificada</span>
                          </span>
                        )}

                        {s.status === 'pendiente' && (
                          <p className="text-[9px] text-slate-400 italic">
                            Esperando confirmación del tutor (tiempo restante máx. 2 horas)
                          </p>
                        )}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </motion.div>
          )}

          {/* 8. RATE TUTOR INDIVIDUALLY */}
          {currentView === ('rate_tutor' as any) && ratingSessionId && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white border rounded-xl p-4 shadow-sm space-y-4"
            >
              <h3 className="text-sm font-bold text-slate-800">Calificar Tutoría Terminada</h3>
              <p className="text-[10px] text-slate-500">
                Tu sesión ha sido completada. Tus comentarios ayudan al administrador y a otros estudiantes a encontrar excelentes instructores.
              </p>

              {/* Star selector */}
              <div className="flex flex-col items-center justify-center py-4 space-y-2">
                <span className="text-xs font-bold text-slate-500">¿Qué puntuación le das al tutor?</span>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingScore(star)}
                      className="p-1.5 focus:outline-none transition-transform active:scale-125"
                    >
                      <Star 
                        size={32} 
                        className={`transition-all ${
                          ratingScore >= star 
                            ? 'text-amber-500 fill-amber-500 drop-shadow-xs' 
                            : 'text-slate-200'
                        }`} 
                      />
                    </button>
                  ))}
                </div>
                <span className="text-xs font-bold text-slate-700 capitalize">
                  {ratingScore === 1 && 'Súper Insatisfecho 😞'}
                  {ratingScore === 2 && 'Insatisfactorio 😕'}
                  {ratingScore === 3 && 'Aceptable 😐'}
                  {ratingScore === 4 && 'Muy Bueno 🙂'}
                  {ratingScore === 5 && '¡Excelente Tutor! 🤩'}
                </span>
              </div>

              {/* Text review */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500">Comentario u Opinión (Opcional)</label>
                <textarea
                  placeholder="Excelente pedagogía, trajo diapositivas y resolvimos todos los parciales..."
                  value={ratingComment}
                  onChange={(e) => setRatingComment(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-xs min-h-20 focus:outline-none focus:ring-2 focus:ring-blue-500"
                ></textarea>
                <p className="text-[9px] text-slate-400">Puedes modificar tu calificación solo una vez dentro de las 24 hs siguientes.</p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentView('sessions')}
                  className="flex-1 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-500"
                >
                  Volver más tarde
                </button>
                <button
                  type="button"
                  onClick={handleSubmitReview}
                  className="flex-1 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg shadow-2xs"
                >
                  Enviar reseña
                </button>
              </div>
            </motion.div>
          )}

          {/* 9. NOTIFICATIONS VIEW */}
          {currentView === 'notifications' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold text-slate-800">Bandeja de Entrada</h2>
                <span className="text-[10px] text-slate-400">{studentNotificationsInbox.length} notificaciones</span>
              </div>

              <div className="space-y-2">
                {studentNotificationsInbox.map((n) => (
                  <div 
                    key={n.id} 
                    onClick={() => onMarkNotificationRead(n.id)}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex gap-3 ${
                      n.read 
                        ? 'bg-white border-slate-100' 
                        : 'bg-blue-50/70 border-blue-100 shadow-3xs'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0 text-brand-blue">
                      <Bell size={14} className={!n.read ? "animate-bounce" : ""} />
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex justify-between items-center">
                        <h4 className={`text-xs font-bold leading-tight ${n.read ? 'text-slate-700' : 'text-slate-900'}`}>{n.title}</h4>
                        {!n.read && <span className="h-1.5 w-1.5 bg-blue-600 rounded-full"></span>}
                      </div>
                      <p className="text-[10px] text-slate-500 leading-normal">{n.message}</p>
                      <span className="block text-[8px] text-slate-400 font-medium">
                        {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))}

                {studentNotificationsInbox.length === 0 && (
                  <div className="bg-white/80 p-8 text-center border text-xs text-slate-400 rounded-xl">
                    No tienes notificaciones en tu bandeja.
                  </div>
                )}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Persistent Bottom navigation for mobile screen styling */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200/80 px-4 py-2 shrink-0 z-20 shadow-md">
        <div className="max-w-xl mx-auto w-full flex items-center justify-between">
          <button
            onClick={() => setCurrentView('dashboard')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 ${
              currentView === 'dashboard' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <User size={18} />
            <span className="text-[9px] font-bold">Inicio</span>
          </button>

          <button
            onClick={() => {
              setSearchTerm('');
              setCurrentView('search');
            }}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 ${
              currentView === 'search' || currentView === 'profile' || currentView === 'book' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <Search size={18} />
            <span className="text-[9px] font-bold">Buscar</span>
          </button>

          <button
            onClick={() => setCurrentView('sessions')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 ${
              currentView === 'sessions' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <Calendar size={18} />
            <span className="text-[9px] font-bold">Mis Clases</span>
          </button>

          <button
            onClick={() => setCurrentView('notifications')}
            className={`flex flex-col items-center gap-0.5 transition-all focus:outline-none flex-1 relative ${
              currentView === 'notifications' ? 'text-brand-blue scale-105 font-bold' : 'text-slate-400'
            }`}
          >
            <Bell size={18} />
            {unreadNotifCount > 0 && (
              <span className="absolute top-0.5 right-6 h-2 w-2 bg-red-600 rounded-full"></span>
            )}
            <span className="text-[9px] font-bold">Inbox</span>
          </button>
        </div>
      </div>
    </div>
  );
}
