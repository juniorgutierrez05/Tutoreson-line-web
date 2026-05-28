import { TutorProfile, TutoringSession, AppNotification, PlatformConfig } from './types';

export const DISPONIBLES_MATERIAS = [
  "Matemáticas", 
  "Cálculo", 
  "Álgebra", 
  "Física", 
  "Química", 
  "Programación", 
  "Python", 
  "Java", 
  "Inglés", 
  "Redacción", 
  "Estadística", 
  "Economía", 
  "Contabilidad", 
  "Redes", 
  "Bases de Datos"
];

// Generar avatar URL de letras
export function getRandomAvatar(name: string): string {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=1565C0,2E7D32,C62828,0D47A1,311B92&textColor=ffffff`;
}

export const INITIAL_TUTORS: TutorProfile[] = [
  {
    id: 'tutor-carlos',
    name: 'Carlos Mendoza',
    email: 'carlos.mendoza@gmail.com',
    education: 'Ingeniería Civil - Universidad Nacional',
    modality: 'ambas',
    pricePerHour: 35000,
    rating: 4.8,
    isApproved: true,
    documentUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=500',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    subjects: ['Matemáticas', 'Cálculo', 'Álgebra'],
    description: 'Profesor apasionado por las ciencias analíticas con más de 4 años de experiencia. Te ayudo a ganar ese parcial de Cálculo diferencial o multivariable fácilmente con método paso a paso.',
    availability: {
      '2026-05-26': ['08:00', '10:00', '14:00', '16:00'],
      '2026-05-27': ['09:00', '11:00', '15:00', '17:00'],
      '2026-05-28': ['08:00', '10:00', '14:00', '16:00'],
      '2026-05-29': ['09:00', '13:00', '15:00'],
      '2026-05-30': ['10:00', '11:00', '12:00']
    },
    reviews: [
      { id: 'rev-1', studentName: 'Alejandro G.', rating: 5, comment: 'Excelente explicación, gracias a Carlos por fin entendí integrales por partes. ¡Súper recomendado!', date: '2026-05-20', isApproved: true },
      { id: 'rev-2', studentName: 'Sofía L.', rating: 4.6, comment: 'Puntual y muy didáctico.', date: '2026-05-18', isApproved: true }
    ]
  },
  {
    id: 'tutor-laura',
    name: 'Laura Jiménez',
    email: 'laura.tutor@gmail.com', // El correo solicitado
    education: 'Ingeniería de Sistemas - Universidad del Norte',
    modality: 'virtual',
    pricePerHour: 40000,
    rating: 4.9,
    isApproved: true,
    documentUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=500',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    subjects: ['Programación', 'Python', 'Java', 'Bases de Datos'],
    description: 'Desarrolladora de software con experiencia en tutorías interactivas. Enseño fundamentos sólidos y resolución lógica de problemas. Olvídate del miedo al código.',
    availability: {
      '2026-05-26': ['10:00', '11:00', '15:00', '16:00'],
      '2026-05-27': ['08:00', '09:00', '14:00', '18:00'],
      '2026-05-28': ['11:00', '15:00', '16:00'],
      '2026-05-29': ['08:00', '10:00', '14:00', '16:00'],
      '2026-05-30': ['09:00', '10:00', '11:00']
    },
    reviews: [
      { id: 'rev-3', studentName: 'Mariana P.', rating: 5, comment: '¡La mejor profesora de programación! Enseña diagramas y sintaxis de forma interactiva.', date: '2026-05-22', isApproved: true },
      { id: 'rev-4', studentName: 'Santiago C.', rating: 4.8, comment: 'Excelente disposición y responde de inmediato.', date: '2026-05-19', isApproved: true }
    ]
  },
  {
    id: 'tutor-diego',
    name: 'Diego Torres',
    email: 'diego.torres@gmail.com',
    education: 'Lic. en Física - Universidad Pedagógica',
    modality: 'presencial',
    pricePerHour: 30000,
    rating: 4.5,
    isApproved: true,
    documentUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=500',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    subjects: ['Física', 'Electrónica', 'Álgebra'],
    description: 'Especialista en electromagnetismo y física ondulatoria. Enseño con experimentos visuales y ejemplos cotidianos prácticos.',
    availability: {
      '2026-05-26': ['09:00', '10:00', '13:00', '16:00'],
      '2026-05-27': ['09:00', '10:00', '14:00', '15:00'],
      '2026-05-28': ['08:00', '09:00', '12:00', '15:00'],
      '2026-05-29': ['10:00', '11:00', '14:00']
    },
    reviews: [
      { id: 'rev-5', studentName: 'Daniel F.', rating: 4, comment: 'Explica física clásica muy bien. Recomiendo traer dudas puntuales listas.', date: '2026-05-21', isApproved: true }
    ]
  },
  {
    id: 'tutor-ana',
    name: 'Ana Ruíz',
    email: 'ana.ruiz@gmail.com',
    education: 'Lic. en Idiomas - Universidad del Valle',
    modality: 'ambas',
    pricePerHour: 25000,
    rating: 4.7,
    isApproved: true,
    documentUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=500',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    subjects: ['Inglés', 'Redacción'],
    description: 'Certificación IELTS C2 score 8.5. Enfoque conversacional, corregir redacción de papers académicos, ensayos de admisión y entrevistas de trabajo.',
    availability: {
      '2026-05-26': ['08:00', '10:00', '13:00', '14:00'],
      '2026-05-27': ['09:00', '11:00', '14:00', '17:00'],
      '2026-05-28': ['10:00', '12:00', '15:00', '16:00']
    },
    reviews: [
      { id: 'rev-6', studentName: 'Esteban M.', rating: 5, comment: 'Muy dinámica. Las dos horas se pasan súper rápido y te da feedback escrito.', date: '2026-05-24', isApproved: true }
    ]
  },
  // Tutor pendiente para mostrar aprobación de administrador
  {
    id: 'tutor-andres',
    name: 'Andrés Gómez',
    email: 'andres.gomez@gmail.com',
    education: 'Ingeniería Química - UIS',
    modality: 'ambas',
    pricePerHour: 32000,
    rating: 0,
    isApproved: false, // PENDIENTE DE APROBACIÓN POR ADMIN
    documentUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=500',
    avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AndresGomez',
    subjects: ['Química', 'Física'],
    description: 'Ofrezco explicaciones sencillas de balances de materia, química orgánica e inorgánica. Ayuda con laboratorios universitarios.',
    availability: {
      '2026-05-26': ['08:00', '10:00', '14:00'],
      '2026-05-27': ['09:00', '11:00', '15:00']
    },
    reviews: []
  }
];

export const INITIAL_SESSIONS: TutoringSession[] = [
  {
    id: 'ses-1',
    studentId: 'stud-alejandro',
    studentName: 'Alejandro Gutiérres',
    studentEmail: 'alejandro@cul.edu.co',
    tutorId: 'tutor-laura',
    tutorName: 'Laura Jiménez',
    subject: 'Programación',
    date: '2026-05-26',
    time: '10:00',
    price: 40000,
    commission: 6000, // 15%
    modality: 'virtual',
    status: 'confirmada',
    createdAt: '2026-05-25T14:30:00Z',
    expiresAt: '2026-05-25T16:30:00Z',
    isUnderDemand: false,
    rated: false,
    meetLink: 'https://meet.google.com/tutoresonline'
  },
  {
    id: 'ses-2',
    studentId: 'stud-alejandro',
    studentName: 'Alejandro Gutiérres',
    studentEmail: 'alejandro@cul.edu.co',
    tutorId: 'tutor-carlos',
    tutorName: 'Carlos Mendoza',
    subject: 'Cálculo',
    date: '2026-05-24',
    time: '08:00',
    price: 35000,
    commission: 5250,
    modality: 'presencial',
    status: 'completada',
    createdAt: '2026-05-23T10:00:00Z',
    expiresAt: '2026-05-23T12:00:00Z',
    isUnderDemand: false,
    rated: true,
    meetLink: 'https://meet.google.com/tutoresonline'
  },
  // Una solicitud pendiente que el tutor laura puede aceptar
  {
    id: 'ses-3',
    studentId: 'stud-alejandro',
    studentName: 'Alejandro Gutiérres',
    studentEmail: 'alejandro@cul.edu.co',
    tutorId: 'tutor-laura',
    tutorName: 'Laura Jiménez',
    subject: 'Python',
    date: '2026-05-26',
    time: '15:00',
    price: 40000,
    commission: 6000,
    modality: 'virtual',
    status: 'pendiente',
    createdAt: '2026-05-26T00:00:00Z', // Creada hace poco
    expiresAt: new Date(Date.now() + 7200000).toISOString(), // Expira en 2 horas desde ahora
    isUnderDemand: false,
    rated: false,
    meetLink: 'https://meet.google.com/tutoresonline'
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    userId: 'student', // para todos los estudiantes
    title: 'Tutoría confirmada',
    message: 'Tu sesión de Programación con Laura Jiménez ha sido programada con éxito para hoy a las 10:00.',
    type: 'confirmacion',
    read: false,
    timestamp: '2026-05-25T14:32:00Z'
  },
  {
    id: 'notif-2',
    userId: 'tutor', // para todos los tutores/tutor laura
    title: 'Nueva solicitud de reserva',
    message: 'El estudiante Alejandro Gutiérres te ha enviado una solicitud para clase de Python hoy 15:00. Responde antes de que expire.',
    type: 'general',
    read: false,
    timestamp: '2026-05-26T00:01:00Z'
  }
];

export const INITIAL_CONFIG: PlatformConfig = {
  commissionPercentage: 15
};
