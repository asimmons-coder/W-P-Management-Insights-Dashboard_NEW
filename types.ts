
export enum SessionStatus {
  COMPLETED = 'Completed',
  NO_SHOW = 'No-Show',
  SCHEDULED = 'Scheduled',
}

export interface Session {
  id: string;
  number: number;
  date: string;
  status: SessionStatus;
  notes?: string;
}

export interface Employee {
  id: string;
  name: string; // Full name for display in other parts of the app
  firstName?: string;
  lastName?: string;
  program: string;
  sessions: Session[];
  // computed fields
  totalSessions: number;
  completedSessions: number;
  noShows: number;
  scheduledSessions: number;

  // HR / Manager Fields
  email?: string;
  department?: string;
  jobTitle?: string;
  companyRole?: string; // e.g. 'People Manager', 'Individual Contributor'
  startDate?: string;
  endDate?: string; // Termination date
  notes?: string;
}

export interface DashboardStats {
  totalEmployees: number;
  totalSessions: number;
  completedSessions: number;
}