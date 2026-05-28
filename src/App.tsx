import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TutorProfile, TutoringSession, AppNotification, PlatformConfig, UserRole 
} from './types';
import { 
  INITIAL_TUTORS, INITIAL_SESSIONS, INITIAL_NOTIFICATIONS, INITIAL_CONFIG, getRandomAvatar 
} from './data';
import DeviceSimulator from './components/DeviceSimulator';
import RoleStudent from './components/RoleStudent';
import RoleTutor from './components/RoleTutor';
import RoleAdmin from './components/RoleAdmin';
import { 
  BookOpen, Mail, Key, Sparkles, LogIn, ArrowRight, RefreshCw, 
  HelpCircle, UserPlus, Info, Compass, Shield, CheckCircle, Upload
} from 'lucide-react';

export default function App() {
  // --- Persistent Storage State ---
  const [tutors, setTutors] = useState<TutorProfile[]>([]);
  const [sessions, setSessions] = useState<TutoringSession[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [config, setConfig] = useState<PlatformConfig>(INITIAL_CONFIG);

  // App-level flow states
  const [activeScreen, setActiveScreen] = useState<'SPLASH' | 'ROLE_SELECT' | 'LOGIN' | 'REGISTER_STUDENT' | 'REGISTER_TUTOR' | 'RECOVER' | 'VERIFY_CODE' | 'APP_ACTIVE'>('SPLASH');
  const [selectedRoleGroup, setSelectedRoleGroup] = useState<UserRole>('student');
  const [currentRoleActive, setCurrentRoleActive] = useState<UserRole | null>(null);

  // Logged-in user tracking
  const [studentUser, setStudentUser] = useState<{ name: string; email: string; institution: string } | null>(null);
  const [tutorUser, setTutorUser] = useState<TutorProfile | null>(null);

  // UI inputs inside Auth screens
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showGoogleSignEffect, setShowGoogleSignEffect] = useState(false);

  // SignUp forms
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regCollege, setRegCollege] = useState('');
  
  // Tutor SignUp details
  const [regTutorSubjects, setRegTutorSubjects] = useState<string[]>([]);
  const [regTutorDegree, setRegTutorDegree] = useState('Licenciatura');
  const [regTutorPrice, setRegTutorPrice] = useState('30000');
  const [regTutorBio, setRegTutorBio] = useState('');
  const [regTutorModality, setRegTutorModality] = useState<'virtual' | 'presencial' | 'ambas'>('virtual');
  const [regTutorDocUploaded, setRegTutorDocUploaded] = useState(false);

  // Recovery views
  const [recoverEmail, setRecoverEmail] = useState('');
  const [recoverSent, setRecoverSent] = useState(false);
  const [verifyOtp, setVerifyOtp] = useState('');

  // Floating helper controls
  const [showSandboxHelp, setShowSandboxHelp] = useState(true);

  // --- Initialize Platform State with LocalStorage matching standard Mobile Local DB ---
  useEffect(() => {
    // 1. Tutors
    const savedTutors = localStorage.getItem('tutores_tutors');
    if (savedTutors) {
      setTutors(JSON.parse(savedTutors));
    } else {
      setTutors(INITIAL_TUTORS);
      localStorage.setItem('tutores_tutors', JSON.stringify(INITIAL_TUTORS));
    }

    // 2. Sessions
    const savedSessions = localStorage.getItem('tutores_sessions');
    if (savedSessions) {
      setSessions(JSON.parse(savedSessions));
    } else {
      setSessions(INITIAL_SESSIONS);
      localStorage.setItem('tutores_sessions', JSON.stringify(INITIAL_SESSIONS));
    }

    // 3. Notifications
    const savedNotifications = localStorage.getItem('tutores_notifications');
    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    } else {
      setNotifications(INITIAL_NOTIFICATIONS);
      localStorage.setItem('tutores_notifications', JSON.stringify(INITIAL_NOTIFICATIONS));
    }

    // 4. Config
    const savedConfig = localStorage.getItem('tutores_config');
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
    } else {
      setConfig(INITIAL_CONFIG);
      localStorage.setItem('tutores_config', JSON.stringify(INITIAL_CONFIG));
    }

    // Auto-advance splash
    const timer = setTimeout(() => {
      setActiveScreen('ROLE_SELECT');
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  // Sync state helpers
  const saveTutorsConfig = (newList: TutorProfile[]) => {
    setTutors(newList);
    localStorage.setItem('tutores_tutors', JSON.stringify(newList));
  };

  const saveSessionsConfig = (newList: TutoringSession[]) => {
    setSessions(newList);
    localStorage.setItem('tutores_sessions', JSON.stringify(newList));
  };

  const saveNotificationsConfig = (newList: AppNotification[]) => {
    setNotifications(newList);
    localStorage.setItem('tutores_notifications', JSON.stringify(newList));
  };

  const saveCommissionPercentage = (percent: number) => {
    const updated = { ...config, commissionPercentage: percent };
    setConfig(updated);
    localStorage.setItem('tutores_config', JSON.stringify(updated));
  };

  // --- Auth Handlers & Presets ---
  const handlePerformLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const emailTrim = loginEmail.trim().toLowerCase();
    
    // Check credentials matching user selection role
    if (selectedRoleGroup === 'student') {
      if (emailTrim === 'alejandro@cul.edu.co' && loginPass === 'Prueba1234') {
        const studentInfo = { name: 'Alejandro Gutiérres', email: emailTrim, institution: 'Corporación Universitaria Latinoamericana' };
        setStudentUser(studentInfo);
        setCurrentRoleActive('student');
        setActiveScreen('APP_ACTIVE');
      } else {
        setLoginError('Credenciales incorrectas de estudiante. Intenta: alejandro@cul.edu.co / Prueba1234');
      }
    } else if (selectedRoleGroup === 'tutor') {
      const matchTutor = tutors.find(t => t.email.toLowerCase() === emailTrim);
      if (matchTutor && loginPass === 'Prueba1234') {
        setTutorUser(matchTutor);
        setCurrentRoleActive('tutor');
        setActiveScreen('APP_ACTIVE');
      } else {
        setLoginError('Credenciales incorrectas de Tutor. Usa: laura.tutor@gmail.com / Prueba1234');
      }
    } else if (selectedRoleGroup === 'admin') {
      if (emailTrim === 'admin@tutoresonline.com' && loginPass === 'Administrador1234') {
        setCurrentRoleActive('admin');
        setActiveScreen('APP_ACTIVE');
      } else {
        setLoginError('Credenciales incorrectas de Administrador. Usa: admin@tutoresonline.com / Administrador1234');
      }
    }
  };

  // Preset switch to quickly populate sandbox variables
  const handleActivateRolePreset = (group: 'student' | 'tutor' | 'admin' | null) => {
    if (!group) {
      setCurrentRoleActive(null);
      setStudentUser(null);
      setTutorUser(null);
      setActiveScreen('ROLE_SELECT');
      return;
    }

    setSelectedRoleGroup(group);
    
    if (group === 'student') {
      setStudentUser({
        name: 'Alejandro Gutiérres',
        email: 'alejandro@cul.edu.co',
        institution: 'Corporación Universitaria Latinoamericana'
      });
      setCurrentRoleActive('student');
    } else if (group === 'tutor') {
      const match = tutors.find(t => t.email === 'laura.tutor@gmail.com') || tutors[0];
      setTutorUser(match);
      setCurrentRoleActive('tutor');
    } else if (group === 'admin') {
      setCurrentRoleActive('admin');
    }

    // Instantly bring screen inside bezel
    setActiveScreen('APP_ACTIVE');
  };

  // Google Login mockup wrapper
  const triggerGoogleLoginSim = () => {
    setShowGoogleSignEffect(true);
    setTimeout(() => {
      setShowGoogleSignEffect(false);
      if (selectedRoleGroup === 'student') {
        setStudentUser({
          name: 'Alejandro Gutiérres (Google)',
          email: 'alejandro@cul.edu.co',
          institution: 'C.U. Latinoamericana'
        });
        setCurrentRoleActive('student');
      } else if (selectedRoleGroup === 'tutor') {
        const lauraMatch = tutors.find(t => t.email === 'laura.tutor@gmail.com') || tutors[0];
        setTutorUser(lauraMatch);
        setCurrentRoleActive('tutor');
      } else {
        setCurrentRoleActive('admin');
      }
      setActiveScreen('APP_ACTIVE');
    }, 1500);
  };

  // --- Create student signup flow ---
  const handleStudentRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPass) {
      alert('Por favor rellene todos los campos requeridos');
      return;
    }
    setActiveScreen('VERIFY_CODE');
  };

  const handleVerifyOtpCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyOtp.length < 4) {
      alert('Ingrese el código de 4 dígitos enviado');
      return;
    }
    // Register success and automatically logs in
    setStudentUser({
      name: regName,
      email: regEmail.toLowerCase(),
      institution: regCollege || 'Corporación Universitaria Latinoamericana'
    });
    
    // Enviar bienvenida notification
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      userId: 'student',
      title: '¡Bienvenido a TutoresOn-Line!',
      message: `Hola ${regName}, tu cuenta de estudiante ha sido creada con éxito. Explora materias y reserva tu primera clase hoy.`,
      type: 'general',
      read: false,
      timestamp: new Date().toISOString()
    };
    saveNotificationsConfig([newNotif, ...notifications]);

    setCurrentRoleActive('student');
    setActiveScreen('APP_ACTIVE');
  };

  // --- Create Tutor signup flow ---
  const handleTutorRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPass || !regTutorBio) {
      alert('Por favor rellene Nombre, Correo, Clave y una breve descripción');
      return;
    }

    const priceNum = parseInt(regTutorPrice) || 30000;
    
    const newTutorProfile: TutorProfile = {
      id: `tutor-${Date.now()}`,
      name: regName,
      email: regEmail.trim().toLowerCase(),
      education: regTutorDegree,
      modality: regTutorModality,
      pricePerHour: priceNum,
      rating: 0,
      description: regTutorBio,
      isApproved: false, // REQUIERE APROBACIÓN POR ADMIN
      avatarUrl: getRandomAvatar(regName),
      documentUrl: 'http://uploads.tutoresonline.com/certfications/doc_valid.pdf',
      subjects: regTutorSubjects.length > 0 ? regTutorSubjects : ['Matemáticas'],
      reviews: [],
      availability: {
        '2026-05-26': ['09:00', '14:00', '16:00'],
        '2026-05-27': ['10:00', '15:00', '17:00']
      }
    };

    saveTutorsConfig([...tutors, newTutorProfile]);

    alert('¡Te has registrado como Candidato a Tutor con éxito!\n\nNota: Un administrador revisará tus documentos de certificación cargados en las próximas horas. Tu perfil se activará tan pronto como sea aprobado.');
    
    // Switch to administrator login to let them easily play the approval scenario
    setSelectedRoleGroup('admin');
    setActiveScreen('LOGIN');
  };

  // --- Reset/Restore Sandbox database ---
  const restoreDefaultSandboxDb = () => {
    localStorage.removeItem('tutores_tutors');
    localStorage.removeItem('tutores_sessions');
    localStorage.removeItem('tutores_notifications');
    localStorage.removeItem('tutores_config');
    setTutors(INITIAL_TUTORS);
    setSessions(INITIAL_SESSIONS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setConfig(INITIAL_CONFIG);
    setCurrentRoleActive('student');
    setActiveScreen('ROLE_SELECT');
    alert('Base de Datos del simulador re-inicializada con los datos de prueba de Carlos, Laura, Diego, Ana, y Alejandro.');
  };

  // Trigger push alert manually
  const triggerPushBannerNotification = () => {
    const freshNotifId = `notif-${Date.now()}`;
    const pushMsg: AppNotification = {
      id: freshNotifId,
      userId: currentRoleActive || 'student',
      title: '🔔 Alerta de TutoresOn-Line',
      message: 'Esta es una advertencia de prueba. Tu clase académica iniciará en breve. ¡Prepara tus preguntas!',
      type: 'recordatorio',
      read: false,
      timestamp: new Date().toISOString()
    };
    saveNotificationsConfig([pushMsg, ...notifications]);
    alert('Simulando Push Alert: Se ha agregado una notificación al Inbox de tu rol actual.');
  };

  // --- Student action synchronizers ---
  const handleStudentBooksSession = (newSessData: Omit<TutoringSession, 'id' | 'createdAt' | 'expiresAt' | 'meetLink'>) => {
    const newSess: TutoringSession = {
      ...newSessData,
      id: `ses-${Date.now()}`,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7200000).toISOString(),
      meetLink: 'https://meet.google.com/tutoresonline'
    };

    saveSessionsConfig([newSess, ...sessions]);

    // Send notification to both student and tutor
    const studentNotif: AppNotification = {
      id: `notif-s-${Date.now()}`,
      userId: 'student',
      title: 'Tutoría Programada',
      message: `Tu pago de $${(newSess.price + newSess.commission).toLocaleString()} COP ha sido aprobado. Clase de ${newSess.subject} confirmada hoy.`,
      type: 'pago',
      read: false,
      timestamp: new Date().toISOString()
    };

    const tutorNotif: AppNotification = {
      id: `notif-t-${Date.now()}`,
      userId: 'tutor',
      title: 'Nueva Sesión Recibida',
      message: `${newSess.studentName} ha reservado una clase de ${newSess.subject} el ${newSess.date} a las ${newSess.time} hs.`,
      type: 'confirmacion',
      read: false,
      timestamp: new Date().toISOString()
    };

    saveNotificationsConfig([studentNotif, tutorNotif, ...notifications]);
  };

  const handleStudentAddsReview = (tutorId: string, score: number, comment: string) => {
    const updated = tutors.map(t => {
      if (t.id === tutorId) {
        const newReview = {
          id: `rev-${Date.now()}`,
          studentName: studentUser?.name || 'Alejandro G.',
          rating: score,
          comment: comment,
          date: new Date().toISOString().split('T')[0],
          isApproved: true // Las del simulador se aprueban auto pero el admin las puede moderar
        };
        const newList = [newReview, ...t.reviews];
        // Recalculate average rating
        const avg = parseFloat((newList.reduce((acc, cr) => acc + cr.rating, 0) / newList.length).toFixed(1));
        return {
          ...t,
          rating: avg,
          reviews: newList
        };
      }
      return t;
    });

    saveTutorsConfig(updated);
  };

  const handleMarkNotifStudentRead = (id: string) => {
    saveNotificationsConfig(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  // Underdemand simulator
  const triggerSimulatedDemandSearch = (subj: string, onSuccess: (tutorId: string) => void) => {
    // Matches first tutor who teaches this subject and is approved
    setTimeout(() => {
      const match = tutors.find(t => t.isApproved && t.subjects.includes(subj));
      if (match) {
        onSuccess(match.id);
      } else {
        alert('Lo sentimos, ningún tutor para esa materia se encuentra disponible ahora en el modo bajo demanda.');
      }
    }, 4500);
  };

  // --- Tutor action synchronizers ---
  const handleUpdateTutorProfile = (updated: TutorProfile) => {
    saveTutorsConfig(tutors.map(t => t.id === updated.id ? updated : t));
    setTutorUser(updated);
  };

  const handleAcceptSessionByTutor = (sessId: string) => {
    // Cambia estado a confirmada
    const updatedSess = sessions.map(s => {
      if (s.id === sessId) {
        return { ...s, status: 'confirmada' as any };
      }
      return s;
    });
    saveSessionsConfig(updatedSess);

    // Notify student
    const match = sessions.find(s => s.id === sessId);
    if (match) {
      const studNotif: AppNotification = {
        id: `notif-s-acc-${Date.now()}`,
        userId: 'student',
        title: '¡Tutoría Aceptada!',
        message: `El tutor ${match.tutorName} aceptó tu solicitud para la clase de ${match.subject}.`,
        type: 'confirmacion',
        read: false,
        timestamp: new Date().toISOString()
      };
      saveNotificationsConfig([studNotif, ...notifications]);
    }
  };

  const handleRejectSessionByTutor = (sessId: string) => {
    // Cambia estado a cancelada / reembolsada
    const updatedSess = sessions.map(s => {
      if (s.id === sessId) {
        return { ...s, status: 'cancelada' as any };
      }
      return s;
    });
    saveSessionsConfig(updatedSess);

    // Notify student of cancel
    const match = sessions.find(s => s.id === sessId);
    if (match) {
      const studNotif: AppNotification = {
        id: `notif-s-can-${Date.now()}`,
        userId: 'student',
        title: 'Tutoría Cancelada',
        message: `${match.tutorName} ha cancelado la solicitud. Se ha emitido un reembolso a tu tarjeta.`,
        type: 'cancelacion',
        read: false,
        timestamp: new Date().toISOString()
      };
      saveNotificationsConfig([studNotif, ...notifications]);
    }
  };

  const handleToggleTutorAvailability = (dateStr: string, hourStr: string) => {
    if (!tutorUser) return;
    
    const datesMap = { ...tutorUser.availability };
    const currentSlots = datesMap[dateStr] || [];

    let updatedSlots: string[];
    if (currentSlots.includes(hourStr)) {
      updatedSlots = currentSlots.filter(it => it !== hourStr);
    } else {
      updatedSlots = [...currentSlots, hourStr].sort();
    }

    datesMap[dateStr] = updatedSlots;

    const updatedTutor = {
      ...tutorUser,
      availability: datesMap
    };

    handleUpdateTutorProfile(updatedTutor);
  };

  // --- Admin action synchronizers ---
  const handleApproveTutorByAdmin = (tutorId: string) => {
    const updated = tutors.map(t => t.id === tutorId ? { ...t, isApproved: true } : t);
    saveTutorsConfig(updated);
    
    const tutorMatch = tutors.find(t => t.id === tutorId);
    if (tutorMatch) {
      // Send approval notification
      const tutNotif: AppNotification = {
        id: `notif-app-${Date.now()}`,
        userId: 'tutor',
        title: '¡Perfil Aprobado!',
        message: `Felicitaciones, el administrador aprobó tu hoja de vida. Ya eres visible para todos los estudiantes.`,
        type: 'confirmacion',
        read: false,
        timestamp: new Date().toISOString()
      };
      saveNotificationsConfig([tutNotif, ...notifications]);
    }
    alert('El tutor ha sido aprobado exitosamente y ya puede ser programado.');
  };

  const handleRejectTutorByAdmin = (tutorId: string) => {
    // Remove tutor from list for sandbox simplification
    const updated = tutors.filter(t => t.id !== tutorId);
    saveTutorsConfig(updated);
    alert('El perfil del tutor ha sido rechazado y removido de la base de datos.');
  };

  const handleModerateCommentByAdmin = (tutorId: string, reviewId: string, action: 'approve' | 'delete') => {
    const updatedTutors = tutors.map(t => {
      if (t.id === tutorId) {
        let updatedReviews;
        if (action === 'delete') {
          updatedReviews = t.reviews.filter(r => r.id !== reviewId);
        } else {
          updatedReviews = t.reviews.map(r => r.id === reviewId ? { ...r, isApproved: true, reported: false } : r);
        }
        return {
          ...t,
          reviews: updatedReviews
        };
      }
      return t;
    });

    saveTutorsConfig(updatedTutors);
    alert(`El comentario ha sido ${action === 'delete' ? 'eliminado permanentemente' : 'aprobado'}.`);
  };

  return (
    <DeviceSimulator
      activeRole={currentRoleActive}
      onSetPresetRole={handleActivateRolePreset}
      onResetDatabase={restoreDefaultSandboxDb}
      onTriggerMockPush={triggerPushBannerNotification}
      onShowHelpToggle={() => setShowSandboxHelp(!showSandboxHelp)}
      showHelp={showSandboxHelp}
    >
      <div className="h-full bg-white select-none relative flex flex-col text-slate-800">
        
        {/* VIEW ROUTER FOR PRE-AUTH MODULES */}
        <AnimatePresence mode="wait">
          
          {/* A. SPLASH SCREEN */}
          {activeScreen === 'SPLASH' && (
            <motion.div
              key="splash"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-brand-blue flex flex-col items-center justify-center p-6 text-white text-center z-50"
            >
              <div className="space-y-4">
                <motion.div
                  initial={{ scale: 0.8, rotate: -15 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 100 }}
                  className="mx-auto h-20 w-20 bg-white text-brand-blue rounded-3xl flex items-center justify-center shadow-lg transform"
                >
                  <BookOpen size={42} className="text-brand-blue stroke-[2.5]" />
                </motion.div>
                
                <div className="space-y-1">
                  <h1 className="text-2xl font-black tracking-tight uppercase">TutoresOn-Line</h1>
                  <p className="text-xs text-blue-100 font-medium font-mono">Excelencia Académica al Instante</p>
                </div>
              </div>

              {/* Progress bar simulation */}
              <div className="absolute bottom-16 left-12 right-12 space-y-2">
                <div className="w-full h-1 bg-blue-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 1.8, ease: 'easeInOut' }}
                    className="h-full bg-green-400"
                  ></motion.div>
                </div>
                <p className="text-[10px] text-blue-200/80 uppercase font-mono tracking-wider">Iniciando base de datos local...</p>
              </div>
            </motion.div>
          )}

          {/* B. ROLE SELECTION */}
          {activeScreen === 'ROLE_SELECT' && (
            <motion.div
              key="role_select"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white flex flex-col justify-between p-6 z-40"
            >
              <div className="space-y-2 text-center pt-8">
                <div className="inline-flex p-3 bg-blue-50 text-brand-blue rounded-2xl mb-2">
                  <Compass size={32} />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">¿Cómo deseas unirte?</h2>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">Selecciona tu perfil de usuario para iniciar sesión en la plataforma de tutorías.</p>
              </div>

              {/* Grid of entry buttons */}
              <div className="space-y-3 my-auto">
                <button
                  onClick={() => {
                    setSelectedRoleGroup('student');
                    setActiveScreen('LOGIN');
                  }}
                  className="w-full group p-4 border border-slate-200 rounded-2xl flex items-center justify-between text-left hover:border-brand-blue hover:bg-slate-50 transition-all focus:outline-none"
                >
                  <div>
                    <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wide group-hover:text-brand-blue">Soy Estudiante</h3>
                    <p className="text-[10px] text-slate-400 leading-normal">Busca tutores, reserva horas, realiza videollamadas.</p>
                  </div>
                  <ArrowRight size={14} className="text-slate-400 group-hover:text-brand-blue" />
                </button>

                <button
                  onClick={() => {
                    setSelectedRoleGroup('tutor');
                    setActiveScreen('LOGIN');
                  }}
                  className="w-full group p-4 border border-slate-200 rounded-2xl flex items-center justify-between text-left hover:border-brand-blue hover:bg-slate-50 transition-all focus:outline-none"
                >
                  <div>
                    <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wide group-hover:text-brand-blue">Soy Tutor Académico</h3>
                    <p className="text-[10px] text-slate-400 leading-normal font-sans">Gestiona tu agenda, dicta asignaturas, recibe honorarios.</p>
                  </div>
                  <ArrowRight size={14} className="text-slate-400 group-hover:text-brand-blue" />
                </button>

                <button
                  onClick={() => {
                    setSelectedRoleGroup('admin');
                    setActiveScreen('LOGIN');
                  }}
                  className="w-full group p-4 border border-slate-200 rounded-2xl flex items-center justify-between text-left hover:border-red-500 hover:bg-slate-50 transition-all focus:outline-none"
                >
                  <div>
                    <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wide group-hover:text-red-500">Administrador de Red</h3>
                    <p className="text-[10px] text-slate-400 leading-normal">Aprueba hojas de vida, modera comentarios, ajusta tarifas.</p>
                  </div>
                  <ArrowRight size={14} className="text-slate-400 group-hover:text-red-500" />
                </button>
              </div>

              <div className="text-center text-[10px] text-slate-400">
                Al continuar aceptas nuestros términos de servicio y políticas de reembolso estudiantiles.
              </div>
            </motion.div>
          )}

          {/* C. GENERAL LOGIN FORM */}
          {activeScreen === 'LOGIN' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white p-6 flex flex-col justify-between overflow-y-auto z-40"
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex justify-between items-center pb-2 border-b">
                  <button 
                    onClick={() => setActiveScreen('ROLE_SELECT')}
                    className="text-xs font-bold text-slate-400 hover:text-slate-800 focus:outline-none"
                  >
                    ← Volver
                  </button>
                  <span className="text-[10px] bg-blue-100 text-brand-blue font-bold px-2.5 py-0.5 rounded-full uppercase">
                    Rol: {selectedRoleGroup}
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900">Iniciar Sesión</h2>
                  <p className="text-[11px] text-slate-400">Introduce tus credenciales para administrar tus tutorías académicas.</p>
                </div>

                {loginError && (
                  <div className="bg-red-50 border border-red-200 text-brand-danger text-[10px] p-2.5 rounded-lg font-medium">
                    {loginError}
                  </div>
                )}

                {/* Login Form */}
                <form onSubmit={handlePerformLoginSubmit} className="space-y-3.5 pt-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Correo Electrónico</label>
                    <div className="relative">
                      <Mail className="absolute left-2.5 top-2.5 text-slate-400" size={14} />
                      <input
                        type="email"
                        required
                        placeholder="ejemplo@correo.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full bg-slate-50 border rounded-lg pl-8 pr-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Contraseña</label>
                      <button
                        type="button"
                        onClick={() => setActiveScreen('RECOVER')}
                        className="text-[9px] font-bold text-brand-blue hover:underline focus:outline-none"
                      >
                        ¿Olvidaste tu contraseña?
                      </button>
                    </div>
                    <div className="relative">
                      <Key className="absolute left-2.5 top-2.5 text-slate-400" size={14} />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={loginPass}
                        onChange={(e) => setLoginPass(e.target.value)}
                        className="w-full bg-slate-50 border rounded-lg pl-8 pr-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 text-slate-800"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-brand-blue hover:bg-brand-blue-dark text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 uppercase tracking-wider"
                  >
                    <LogIn size={14} />
                    <span>Autenticarse</span>
                  </button>
                </form>

                {/* Simulated Google Button */}
                <div className="space-y-2 pt-2 text-center">
                  <p className="text-[9px] text-slate-400 uppercase tracking-widest">O accede de forma rápida</p>
                  
                  <button
                    type="button"
                    onClick={triggerGoogleLoginSim}
                    disabled={showGoogleSignEffect}
                    className="w-full py-1.5 bg-white border rounded-xl font-bold text-[10px] text-slate-600 flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors focus:outline-none"
                  >
                    {showGoogleSignEffect ? (
                      <span className="text-[10px] text-slate-400 animate-pulse">Iniciando Google OAuth...</span>
                    ) : (
                      <>
                        <span className="text-red-600 font-bold">G</span>
                        <span>Continuar con Google</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Presets reminder bar */}
              <div className="space-y-3 pt-4 border-t">
                {selectedRoleGroup !== 'admin' && (
                  <div className="text-center">
                    <p className="text-[10px] text-slate-400">¿No tienes una cuenta aún?</p>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedRoleGroup === 'student') setActiveScreen('REGISTER_STUDENT');
                        else setActiveScreen('REGISTER_TUTOR');
                      }}
                      className="text-[11px] font-bold text-brand-blue hover:underline focus:outline-none mt-1"
                    >
                      {selectedRoleGroup === 'student' ? 'Regístrate como Estudiante' : 'Únete como Tutor Académico'}
                    </button>
                  </div>
                )}
                
                {/* Credentials shortcuts inside bezel */}
                <div className="bg-slate-50 border border-slate-150 p-2 rounded-xl">
                  <p className="text-[9px] font-bold text-slate-400 uppercase text-center mb-1">💡 CLAVES DE DEMOSTRACIÓN</p>
                  
                  <div className="grid grid-cols-2 gap-1 text-[9px] text-slate-600 font-medium">
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedRoleGroup === 'student') {
                          setLoginEmail('alejandro@cul.edu.co');
                          setLoginPass('Prueba1234');
                        } else if (selectedRoleGroup === 'tutor') {
                          setLoginEmail('laura.tutor@gmail.com');
                          setLoginPass('Prueba1234');
                        } else {
                          setLoginEmail('admin@tutoresonline.com');
                          setLoginPass('Administrador1234');
                        }
                      }}
                      className="col-span-2 py-1 bg-white border rounded text-slate-600 font-bold hover:bg-slate-100"
                    >
                      Pre-llenar Clave de Prueba
                    </button>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* D. REGISTER STUDENT VIEW */}
          {activeScreen === 'REGISTER_STUDENT' && (
            <motion.div
              key="reg_student"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white p-6 overflow-y-auto flex flex-col justify-between z-45"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-2 border-b">
                  <button onClick={() => setActiveScreen('LOGIN')} className="text-xs font-bold text-slate-400 hover:text-slate-850">← Atrás</button>
                  <span className="text-[10px] font-bold text-brand-blue bg-blue-50 px-2 py-0.5 rounded border">Registro Estudiante</span>
                </div>

                <div className="space-y-1">
                  <h2 className="text-base font-bold text-slate-900">Formulario Estudiantil</h2>
                  <p className="text-[10px] text-slate-400">Regístrate para buscar inmediatamente asesores académicos.</p>
                </div>

                <form onSubmit={handleStudentRegisterSubmit} className="space-y-3 pt-2">
                  <div className="space-y-0.5">
                    <label className="block text-[9px] font-bold text-slate-500 uppercase">Nombre Completo</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Alejandro Gutiérres"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full bg-slate-50 border p-2 text-xs rounded-lg text-slate-800"
                    />
                  </div>

                  <div className="space-y-0.5">
                    <label className="block text-[9px] font-bold text-slate-500 uppercase">Correo Electrónico</label>
                    <input
                      type="email"
                      required
                      placeholder="alejandro@cul.edu.co"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full bg-slate-50 border p-2 text-xs rounded-lg text-slate-800"
                    />
                  </div>

                  <div className="space-y-0.5">
                    <label className="block text-[9px] font-bold text-slate-500 uppercase">Contraseña</label>
                    <input
                      type="password"
                      required
                      placeholder="Prueba1234"
                      value={regPass}
                      onChange={(e) => setRegPass(e.target.value)}
                      className="w-full bg-slate-50 border p-2 text-xs rounded-lg text-slate-800"
                    />
                  </div>

                  <div className="space-y-0.5">
                    <label className="block text-[9px] font-bold text-slate-500 uppercase">Institución de Estudio</label>
                    <input
                      type="text"
                      required
                      placeholder="Corporación Universitaria Latinoamericana"
                      value={regCollege}
                      onChange={(e) => setRegCollege(e.target.value)}
                      className="w-full bg-slate-50 border p-2 text-xs rounded-lg text-slate-800"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-brand-blue hover:bg-blue-700 text-white font-bold text-xs rounded-xl uppercase tracking-wider shadow-sm mt-1"
                  >
                    Crear mi Cuenta
                  </button>
                </form>
              </div>

              <div className="text-center text-[10px] text-slate-400 pt-4 border-t mt-4">
                Se enviará un correo electrónico para verificar tu correo estudiantil.
              </div>
            </motion.div>
          )}

          {/* E. VERIFY OTP SCREEN (Student specific requirement) */}
          {activeScreen === 'VERIFY_CODE' && (
            <motion.div
              key="verify_code"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white p-6 flex flex-col justify-between z-50 text-center"
            >
              <div className="space-y-4 pt-8">
                <div className="mx-auto h-12 w-12 bg-blue-50 text-brand-blue rounded-full flex items-center justify-center ring-4 ring-blue-100">
                  <Mail size={24} />
                </div>
                
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-800">Verifica tu Correo</h3>
                  <p className="text-[10px] text-slate-500 max-w-sm mx-auto">Hemos enviado de manera simulada un OTP de 4 dígitos a <strong className="text-slate-800">{regEmail || 'alejandro@cul.edu.co'}</strong>. Por favor ingrésalo.</p>
                </div>

                <form onSubmit={handleVerifyOtpCode} className="space-y-4 max-w-xs mx-auto pt-2">
                  <input
                    type="text"
                    required
                    placeholder="1234"
                    value={verifyOtp}
                    onChange={(e) => setVerifyOtp(e.target.value.replace(/[^0-9]/, ''))}
                    maxLength={4}
                    className="w-24 mx-auto text-center tracking-[8px] bg-slate-100 border-2 border-slate-200 rounded-lg p-2.5 text-base font-extrabold focus:outline-none focus:border-blue-500"
                  />

                  <button
                    type="submit"
                    className="w-full py-2 bg-brand-success hover:bg-green-700 text-white font-bold text-xs rounded-xl uppercase tracking-wider"
                  >
                    Verificar e ingresar
                  </button>
                </form>
              </div>

              <p className="text-[10px] text-slate-400">¿No te llegó el código? Presiona <span className="text-brand-blue font-bold cursor-pointer hover:underline">Re-enviar OTP</span>.</p>
            </motion.div>
          )}

          {/* F. REGISTER TUTOR VIEW */}
          {activeScreen === 'REGISTER_TUTOR' && (
            <motion.div
              key="reg_tutor"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white p-6 overflow-y-auto flex flex-col justify-between z-45"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-2 border-b">
                  <button onClick={() => setActiveScreen('LOGIN')} className="text-xs font-bold text-slate-400 hover:text-slate-850">← Atrás</button>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border">Registro Tutor</span>
                </div>

                <div className="space-y-0.5">
                  <h2 className="text-base font-bold text-slate-900">Postularse como Tutor</h2>
                  <p className="text-[10px] text-slate-400">Requiere subir certificados y validación admin.</p>
                </div>

                <form onSubmit={handleTutorRegisterSubmit} className="space-y-2.5 pt-1 text-left">
                  <div className="space-y-0.5">
                    <label className="block text-[9px] font-bold text-slate-500 uppercase">Nombre Completo</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Laura Jiménez"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full bg-slate-50 border p-1.5 text-xs rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="block text-[9px] font-bold text-slate-500 uppercase">Correo</label>
                      <input
                        type="email"
                        required
                        placeholder="laura@gmail.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="w-full bg-slate-50 border p-1.5 text-xs rounded-lg"
                      />
                    </div>

                    <div className="space-y-0.5">
                      <label className="block text-[9px] font-bold text-slate-500 uppercase">Clave</label>
                      <input
                        type="password"
                        required
                        placeholder="Prueba1234"
                        value={regPass}
                        onChange={(e) => setRegPass(e.target.value)}
                        className="w-full bg-slate-50 border p-1.5 text-xs rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="block text-[9px] font-bold text-slate-500 uppercase">Precio por Hora (COP)</label>
                      <input
                        type="number"
                        required
                        placeholder="40000"
                        value={regTutorPrice}
                        onChange={(e) => setRegTutorPrice(e.target.value)}
                        className="w-full bg-slate-50 border p-1.5 text-xs rounded-lg font-mono"
                      />
                    </div>

                    <div className="space-y-0.5">
                      <label className="block text-[9px] font-bold text-slate-500 uppercase">Nivel/Título</label>
                      <input
                        type="text"
                        placeholder="Ingeniera o Licenciada"
                        value={regTutorDegree}
                        onChange={(e) => setRegTutorDegree(e.target.value)}
                        className="w-full bg-slate-50 border p-1.5 text-xs rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <label className="block text-[9px] font-bold text-slate-500 uppercase">Modalidad</label>
                    <select
                      value={regTutorModality}
                      onChange={(e: any) => setRegTutorModality(e.target.value)}
                      className="w-full bg-slate-50 border p-1.5 text-xs rounded-lg"
                    >
                      <option value="virtual">Virtual</option>
                      <option value="presencial">Presencial</option>
                      <option value="ambas">Ambas modalidades</option>
                    </select>
                  </div>

                  <div className="space-y-0.5">
                    <label className="block text-[9px] font-bold text-slate-500 uppercase">Asignaturas (Ingresa una o varias)</label>
                    <input
                      type="text"
                      placeholder="Programación, Python, Cálculo"
                      onChange={(e) => {
                        const arr = e.target.value.split(',').map(s => s.trim()).filter(s => s !== '');
                        setRegTutorSubjects(arr);
                      }}
                      className="w-full bg-slate-50 border p-1.5 text-xs rounded-lg"
                    />
                  </div>

                  <div className="space-y-0.5">
                    <label className="block text-[9px] font-bold text-slate-500 uppercase">Descripción / Bio</label>
                    <textarea
                      required
                      placeholder="Doctor en ingeniería con 10 años enseñando..."
                      value={regTutorBio}
                      onChange={(e) => setRegTutorBio(e.target.value)}
                      className="w-full bg-slate-50 border p-1.5 text-xs rounded-lg min-h-12 leading-normal"
                    ></textarea>
                  </div>

                  {/* Simulated verification files upload widget */}
                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold text-slate-500 uppercase">Hoja de Vida o Certificado (Reemplazo SharedPreferences)</label>
                    <div 
                      onClick={() => setRegTutorDocUploaded(true)}
                      className={`border-2 border-dashed rounded-lg p-2 text-center cursor-pointer transition-colors ${
                        regTutorDocUploaded 
                          ? 'border-emerald-500 bg-emerald-50/50 text-emerald-800' 
                          : 'border-slate-350 hover:border-brand-blue'
                      }`}
                    >
                      <Upload size={14} className="mx-auto text-slate-400 mb-1" />
                      <span className="text-[10px] font-bold">
                        {regTutorDocUploaded ? '✓ Documento_Validacion.pdf cargado' : 'Subir Documento PDF (Licenciatura)'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl uppercase tracking-wider shadow-sm mt-1"
                  >
                    Enviar Postulación
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* G. PASSWORD RECOVERY SCREEN */}
          {activeScreen === 'RECOVER' && (
            <motion.div
              key="recover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white p-6 flex flex-col justify-between z-45"
            >
              <div className="space-y-4 pt-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <button onClick={() => setActiveScreen('LOGIN')} className="text-xs font-bold text-slate-400 hover:text-slate-850">← Atrás</button>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Recuperación</span>
                </div>

                <div className="space-y-1 text-center">
                  <div className="inline-block p-3 bg-red-50 text-brand-danger rounded-full mb-1">
                    <Info size={24} />
                  </div>
                  <h3 className="font-extrabold text-slate-800 text-base">¿Olvidaste tu contraseña?</h3>
                  <p className="text-[10px] text-slate-550 max-w-xs mx-auto">Ingresa tu correo y te enviaremos instrucciones de reseteo.</p>
                </div>

                {recoverSent ? (
                  <div className="bg-green-50 border border-green-200 p-4 rounded-xl text-center space-y-2">
                    <CheckCircle className="mx-auto text-green-600" size={24} />
                    <h4 className="font-bold text-xs text-slate-800">Correo enviado con éxito</h4>
                    <p className="text-[10px] text-slate-500">Se han enviado instrucciones simuladas para restablecer tu ingreso a {recoverEmail}.</p>
                  </div>
                ) : (
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      setRecoverSent(true);
                    }} 
                    className="space-y-3 pt-2"
                  >
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Correo Registrado</label>
                      <input
                        type="email"
                        required
                        placeholder="alejandro@cul.edu.co"
                        value={recoverEmail}
                        onChange={(e) => setRecoverEmail(e.target.value)}
                        className="w-full bg-slate-50 border rounded-lg p-2 text-xs focus:ring-2 focus:ring-blue-500 text-slate-800"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-brand-blue hover:bg-blue-700 text-white font-bold text-xs rounded-xl uppercase tracking-wider"
                    >
                      Enviar Enlace
                    </button>
                  </form>
                )}
              </div>

              <div className="text-center">
                <button 
                  onClick={() => {
                    setRecoverSent(false);
                    setRecoverEmail('');
                    setActiveScreen('LOGIN');
                  }}
                  className="text-xs font-bold text-brand-blue hover:underline focus:outline-none"
                >
                  Volver al inicio de sesión
                </button>
              </div>
            </motion.div>
          )}

          {/* H. SCREEN APP ROUTER ONCE AUTHENTICATED */}
          {activeScreen === 'APP_ACTIVE' && currentRoleActive === 'student' && (
            <motion.div key="student_core" className="absolute inset-0 z-30">
              <RoleStudent
                tutors={tutors}
                sessions={sessions}
                notifications={notifications}
                commissionPercentage={config.commissionPercentage}
                studentUser={studentUser}
                onBookSession={handleStudentBooksSession}
                onAddReview={handleStudentAddsReview}
                onMarkNotificationRead={handleMarkNotifStudentRead}
                onTriggerDemandSearch={triggerSimulatedDemandSearch}
              />
            </motion.div>
          )}

          {activeScreen === 'APP_ACTIVE' && currentRoleActive === 'tutor' && (
            <motion.div key="tutor_core" className="absolute inset-0 z-30">
              <RoleTutor
                tutorProfile={tutorUser}
                sessions={sessions}
                notifications={notifications}
                commissionPercentage={config.commissionPercentage}
                onUpdateTutorProfile={handleUpdateTutorProfile}
                onAcceptSession={handleAcceptSessionByTutor}
                onRejectSession={handleRejectSessionByTutor}
                onToggleAvailabilitySlug={handleToggleTutorAvailability}
              />
            </motion.div>
          )}

          {activeScreen === 'APP_ACTIVE' && currentRoleActive === 'admin' && (
            <motion.div key="admin_core" className="absolute inset-0 z-30">
              <RoleAdmin
                tutors={tutors}
                sessions={sessions}
                commissionPercentage={config.commissionPercentage}
                onUpdateCommission={saveCommissionPercentage}
                onApproveTutor={handleApproveTutorByAdmin}
                onRejectTutor={handleRejectTutorByAdmin}
                onModerateReview={handleModerateCommentByAdmin}
              />
            </motion.div>
          )}

        </AnimatePresence>

      </div>
    </DeviceSimulator>
  );
}
