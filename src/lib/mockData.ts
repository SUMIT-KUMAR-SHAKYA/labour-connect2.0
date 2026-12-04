export type KycStatus = 'verified' | 'pending' | 'rejected';

export interface RecentJob {
  jobId: string;
  date: string;
  customer: string;
  task: string;
  status: 'Completed' | 'Cancelled';
  rating: number;
}

export interface WorkerProfile {
  id: string;
  name: string;
  trade: string;
  location: string;
  rating: number;
  rate: number;
  imageUrl: string;
  experience?: string;
  availability?: string;
  phone?: string;
  fullAddress?: string;
  kycStatus?: KycStatus;
  idFrontImg?: string;
  idBackImg?: string;
  addedByAgentId?: string; // Links worker to a specific Agent
  recentJobs?: RecentJob[];
  coords?: { lat: number; lng: number }; // Real-time GPS coordinates
}

export interface Booking {
  id: string;
  workerId: string;
  date: string;
  duration: string;
  description: string;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled';
}

export interface Agent {
  id: string;
  name: string;
  region: string;
  monthlyTarget: number;
  workersAdded: number;
  issuesResolved: number;
  commission: number;
  isActive: boolean;
}

export interface Ticket {
  id: string;
  userId: string;
  userRole: 'worker' | 'customer';
  issueType: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  assignedTo?: string; // Support ID
  resolutionNotes?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface AuditLog {
  id: string;
  actionBy: string; // ID or Name
  role: 'Admin' | 'Support' | 'Agent' | 'System';
  actionType: string; // e.g., 'UPDATE_USER', 'RESOLVE_TICKET'
  targetId: string; // e.g., 'w1', 'TICKET_123'
  details: string;
  timestamp: string;
}

// ── DEV TEST ACCOUNTS (For Login Logic) ──
export const DEV_TEST_ACCOUNTS = {
  ADMIN: { id: "ADMIN_ROOT", pin: "admin123", role: "admin", route: "/admin/dashboard" },
  SUPPORT: { id: "SUPPORT01", pin: "pass123", role: "support", route: "/support/dashboard" },
  SUPPORT02: { id: "SUPPORT02", pin: "pass123", role: "support", route: "/support/dashboard" },
  SUPPORT03: { id: "SUPPORT03", pin: "pass123", role: "support", route: "/support/dashboard" },
  AGENT: { id: "AGENT001", pin: "1234", role: "agent", route: "/agent/dashboard" },
};

// ── MOCK DATA ──

export const AGENTS: Agent[] = [
  { id: "AGENT001", name: "Ravi Desai", region: "Mumbai", monthlyTarget: 15, workersAdded: 12, issuesResolved: 5, commission: 8500, isActive: true },
  { id: "AGENT002", name: "Anita Sharma", region: "Delhi", monthlyTarget: 20, workersAdded: 22, issuesResolved: 12, commission: 15400, isActive: true },
  { id: "AGENT003", name: "Sunil Verma", region: "Bangalore", monthlyTarget: 10, workersAdded: 4, issuesResolved: 1, commission: 2000, isActive: false },
];

export const TICKETS: Ticket[] = [
  { id: "T-1001", userId: "w1", userRole: "worker", issueType: "Profile Correction", description: "My name is spelled wrong.", status: "Open", createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "T-1002", userId: "w4", userRole: "worker", issueType: "Payment Issue", description: "Haven't received last payment.", status: "In Progress", assignedTo: "SUPPORT01", createdAt: new Date(Date.now() - 172800000).toISOString() },
  { id: "T-1003", userId: "customer_1", userRole: "customer", issueType: "Booking Dispute", description: "Worker did not show up.", status: "Resolved", assignedTo: "SUPPORT01", resolutionNotes: "Refund processed.", createdAt: new Date(Date.now() - 259200000).toISOString(), resolvedAt: new Date().toISOString() },
];

export const AUDIT_LOGS: AuditLog[] = [
  { id: "LOG-001", actionBy: "SYSTEM", role: "System", actionType: "SYSTEM_INIT", targetId: "ALL", details: "Initial database seed completed.", timestamp: new Date(Date.now() - 300000).toISOString() },
  { id: "LOG-002", actionBy: "SUPPORT01", role: "Support", actionType: "RESOLVE_TICKET", targetId: "T-1003", details: "Resolved ticket T-1003 for booking dispute.", timestamp: new Date().toISOString() },
];

const frontAadhaarImg = "https://placehold.co/600x400/f8fafc/334155?text=Aadhaar+Front+Side";
const backAadhaarImg = "https://placehold.co/600x400/f8fafc/334155?text=Aadhaar+Back+Side";

export const DUMMY_WORKERS: WorkerProfile[] = [
  {
    id: "w1",
    name: "Ramesh Kumar",
    trade: "Plumber",
    location: "New Delhi, 110001",
    rating: 4.8,
    rate: 600,
    imageUrl: "https://randomuser.me/api/portraits/men/1.jpg",
    experience: "5 Years",
    phone: "+91 9876543210",
    fullAddress: "Street 12, Near Metro, City Center",
    availability: "Available Now",
    kycStatus: "verified",
    idFrontImg: frontAadhaarImg,
    idBackImg: backAadhaarImg,
    addedByAgentId: "AGENT001",
    coords: { lat: 28.6280, lng: 77.2165 },
    recentJobs: [
      { jobId: "J-001", date: "2026-09-10", customer: "Mrs. Mehra", task: "Bathroom Pipe Repair", status: "Completed", rating: 5 },
      { jobId: "J-002", date: "2026-09-08", customer: "Rajesh S.", task: "Fix kitchen sink leak", status: "Completed", rating: 4 },
      { jobId: "J-003", date: "2026-09-02", customer: "Anjali M.", task: "Install new tap", status: "Completed", rating: 5 },
    ]
  },
  {
    id: "w2",
    name: "Suresh Singh",
    trade: "Electrician",
    location: "Mumbai, 400001",
    rating: 4.9,
    rate: 700,
    imageUrl: "https://randomuser.me/api/portraits/men/2.jpg",
    experience: "8 Years",
    phone: "+91 9876543211",
    fullAddress: "Street 12, Near Metro, City Center",
    availability: "Busy until tomorrow",
    kycStatus: "verified",
    idFrontImg: frontAadhaarImg,
    idBackImg: backAadhaarImg,
    addedByAgentId: "AGENT002",
    coords: { lat: 19.0760, lng: 72.8777 },
    recentJobs: [
      { jobId: "J-004", date: "2026-09-11", customer: "Amit Patel", task: "MCB box installation", status: "Completed", rating: 5 },
      { jobId: "J-005", date: "2026-09-05", customer: "Neeraj", task: "Ceiling fan wiring", status: "Cancelled", rating: 0 },
    ]
  },
  {
    id: "w3",
    name: "Amit Sharma",
    trade: "Carpenter",
    location: "Bangalore, 560001",
    rating: 4.5,
    rate: 800,
    imageUrl: "https://randomuser.me/api/portraits/men/3.jpg",
    experience: "10 Years",
    phone: "+91 9876543212",
    fullAddress: "Street 12, Near Metro, City Center",
    availability: "Available Now",
    kycStatus: "pending",
    idFrontImg: frontAadhaarImg,
    idBackImg: backAadhaarImg,
    addedByAgentId: "AGENT001",
    coords: { lat: 12.9716, lng: 77.5946 },
    recentJobs: [
      { jobId: "J-006", date: "2026-09-09", customer: "Karan Johar", task: "Wooden bed assembly", status: "Completed", rating: 4 },
      { jobId: "J-007", date: "2026-09-01", customer: "Deepika", task: "Fixing wardrobe doors", status: "Completed", rating: 5 },
    ]
  },
  {
    id: "w4",
    name: "Vikram Verma",
    trade: "Painter",
    location: "Pune, 411001",
    rating: 4.7,
    rate: 550,
    imageUrl: "https://randomuser.me/api/portraits/men/4.jpg",
    experience: "3 Years",
    phone: "+91 9876543213",
    fullAddress: "Street 12, Near Metro, City Center",
    availability: "Available Next Week",
    kycStatus: "rejected",
    idFrontImg: frontAadhaarImg,
    idBackImg: backAadhaarImg,
    addedByAgentId: "AGENT002",
    coords: { lat: 18.5204, lng: 73.8567 },
    recentJobs: [
      { jobId: "J-008", date: "2026-09-12", customer: "Sahil K.", task: "Living room touch-ups", status: "Completed", rating: 5 },
      { jobId: "J-009", date: "2026-09-07", customer: "Arvind", task: "Exterior wall painting", status: "Completed", rating: 4 },
    ]
  },
  {
    id: "w5",
    name: "Rajeev Gupta",
    trade: "Mason",
    location: "Gurgaon, 122018",
    rating: 4.6,
    rate: 650,
    imageUrl: "https://randomuser.me/api/portraits/men/5.jpg",
    experience: "6 Years",
    phone: "+91 9876543214",
    fullAddress: "Street 12, Near Metro, City Center",
    availability: "Available Now",
    kycStatus: "verified",
    idFrontImg: frontAadhaarImg,
    idBackImg: backAadhaarImg,
    addedByAgentId: "AGENT001",
    coords: { lat: 28.4595, lng: 77.0266 },
    recentJobs: [
      { jobId: "J-010", date: "2026-09-04", customer: "Gaurav", task: "Tile fixing in bathroom", status: "Completed", rating: 5 },
      { jobId: "J-011", date: "2026-08-29", customer: "Pooja", task: "Plastering damaged wall", status: "Completed", rating: 4 },
    ]
  },
  {
    id: "w6",
    name: "Deepak Yadav",
    trade: "Helper",
    location: "Noida, 201301",
    rating: 4.4,
    rate: 450,
    imageUrl: "https://randomuser.me/api/portraits/men/6.jpg",
    experience: "1 Year",
    phone: "+91 9876543215",
    fullAddress: "Street 12, Near Metro, City Center",
    availability: "Available Now",
    kycStatus: "pending",
    idFrontImg: frontAadhaarImg,
    idBackImg: backAadhaarImg,
    addedByAgentId: "AGENT002",
    coords: { lat: 28.5355, lng: 77.3910 },
    recentJobs: [
      { jobId: "J-012", date: "2026-09-03", customer: "Mohit", task: "Material shifting", status: "Completed", rating: 4 },
      { jobId: "J-013", date: "2026-08-25", customer: "Aarti", task: "Construction site clean-up", status: "Completed", rating: 5 },
    ]
  },
  {
    id: "w7",
    name: "Anil Das",
    trade: "Electrician",
    location: "New Delhi, 110002",
    rating: 4.9,
    rate: 750,
    imageUrl: "https://randomuser.me/api/portraits/men/7.jpg",
    experience: "12 Years",
    phone: "+91 9876543216",
    fullAddress: "Street 12, Near Metro, City Center",
    availability: "Available Now",
    kycStatus: "verified",
    idFrontImg: frontAadhaarImg,
    idBackImg: backAadhaarImg,
    addedByAgentId: "AGENT001",
    coords: { lat: 28.6139, lng: 77.2090 },
    recentJobs: [
      { jobId: "J-014", date: "2026-09-08", customer: "Vikas", task: "Main board replacement", status: "Completed", rating: 5 },
      { jobId: "J-015", date: "2026-09-02", customer: "Sonali", task: "Inverter setup", status: "Completed", rating: 5 },
    ]
  },
  {
    id: "w8",
    name: "Raju Bhai",
    trade: "Plumber",
    location: "Mumbai, 400002",
    rating: 4.7,
    rate: 650,
    imageUrl: "https://randomuser.me/api/portraits/men/8.jpg",
    experience: "7 Years",
    phone: "+91 9876543217",
    fullAddress: "Street 12, Near Metro, City Center",
    availability: "Available Tomorrow",
    kycStatus: "rejected",
    idFrontImg: frontAadhaarImg,
    idBackImg: backAadhaarImg,
    addedByAgentId: "AGENT002",
    coords: { lat: 19.0330, lng: 73.0297 },
    recentJobs: [
      { jobId: "J-016", date: "2026-09-06", customer: "Prakash", task: "Fixing water pump", status: "Completed", rating: 4 },
      { jobId: "J-017", date: "2026-08-28", customer: "Divya", task: "Bathroom renovation", status: "Cancelled", rating: 0 },
    ]
  },
  {
    id: "w9",
    name: "Priya Mehta",
    trade: "Painter",
    location: "Jaipur, 302001",
    rating: 4.8,
    rate: 520,
    imageUrl: "https://randomuser.me/api/portraits/women/1.jpg",
    experience: "4 Years",
    phone: "+91 9876543218",
    fullAddress: "Block C, Sindhi Camp, Jaipur",
    availability: "Available Now",
    kycStatus: "pending",
    idFrontImg: frontAadhaarImg,
    idBackImg: backAadhaarImg,
    addedByAgentId: "AGENT001",
    coords: { lat: 26.9124, lng: 75.7873 },
    recentJobs: [
      { jobId: "J-018", date: "2026-09-10", customer: "Neha", task: "Room accent wall", status: "Completed", rating: 5 },
      { jobId: "J-019", date: "2026-09-05", customer: "Rohit", task: "Balcony painting", status: "Completed", rating: 5 },
    ]
  },
];


