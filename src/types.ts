export type UserRole = 'student' | 'tutor' | 'admin';

export interface Review {
  id: string;
  studentName: string;
  rating: number;
  comment: string;
  date: string;
  isApproved: boolean; // para moderación de contenido
  reported?: boolean;
}

export interface TutorProfile {
  id: string;
  name: string;
  email: string;
  subjects: string[];
  education: string;
  modality: 'virtual' | 'presencial' | 'ambas';
  pricePerHour: number; // en COP
  rating: number;
  description: string;
  isApproved: boolean; // Aprobado por administrador
  avatarUrl: string;
  documentUrl: string; // Documento de verificación
  reviews: Review[];
  availability: { [dateStr: string]: string[] }; // mapa de fecha "YYYY-MM-DD" a horas ["09:00", "14:00"]
}

export interface TutoringSession {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  tutorId: string;
  tutorName: string;
  subject: string;
  date: string;
  time: string;
  price: number; // COP
  commission: number; // COP
  modality: 'virtual' | 'presencial';
  status: 'pendiente' | 'espera_pago' | 'confirmada' | 'en_curso' | 'completada' | 'cancelada' | 'reembolsada';
  createdAt: string;
  expiresAt: string; // tiempo de caducidad para aceptar (2 horas o cuenta regresiva)
  isUnderDemand: boolean;
  rated: boolean;
  meetLink: string;
}

export interface AppNotification {
  id: string;
  userId: string; // Para filtro de rol
  title: string;
  message: string;
  type: 'confirmacion' | 'cancelacion' | 'recordatorio' | 'pago' | 'general';
  read: boolean;
  timestamp: string;
}

export interface PlatformConfig {
  commissionPercentage: number; // por ejemplo 15
}
