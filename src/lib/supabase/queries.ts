import { supabase } from '../supabase';
import { Database } from '@/types/database';
import { Booking, DUMMY_WORKERS } from '@/lib/mockData';

type SupabaseBooking = Database['public']['Tables']['bookings']['Row'];

/**
 * Fallback to Mock Data if Supabase isn't configured or fails.
 */
const isSupabaseConfigured = () => {
  return !!process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL !== 'your-supabase-url';
};

export async function createBooking(booking: Omit<SupabaseBooking, 'id' | 'created_at'>): Promise<{ success: boolean; data?: any; error?: any }> {
  if (isSupabaseConfigured()) {
    try {
      // Use maybeSingle() to prevent 406 when no row is returned
      const { data, error } = await supabase.from('bookings').insert(booking).select().maybeSingle();
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.warn("Supabase insert failed, falling back to localStorage", error);
    }
  }

  // Fallback
  try {
    const existing = localStorage.getItem('user_bookings');
    let bookings: Booking[] = existing ? JSON.parse(existing) : [];
    
    const newBooking: Booking = {
      id: `bk_${Date.now()}`,
      workerId: booking.worker_id,
      date: booking.booking_date,
      duration: booking.duration,
      description: booking.job_description || "",
      status: booking.status
    };
    
    bookings.push(newBooking);
    localStorage.setItem('user_bookings', JSON.stringify(bookings));
    return { success: true, data: newBooking };
  } catch (err) {
    return { success: false, error: err };
  }
}

export async function getCustomerBookings(customerId: string): Promise<any[]> {
  if (isSupabaseConfigured()) {
    try {
      // Select only booking columns — no profiles join to avoid 404 when profiles table is missing
      const { data, error } = await supabase
        .from('bookings')
        .select('id, booking_date, status, amount, worker_id, job_description, duration')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false });

      if (error) {
        // Gracefully log and fall through to localStorage
        console.warn("Bookings fetch error (falling back to local):", error.message);
      } else if (data) {
        return data.map(b => ({
          id: b.id,
          workerName: 'Worker',
          trade: 'Service',
          date: b.booking_date,
          status: b.status === 'pending' ? 'Pending' : b.status === 'accepted' ? 'Active' : 'Completed',
          amount: b.amount || 500
        }));
      }
    } catch (error) {
      console.warn("Supabase fetch failed, falling back to mock:", error);
    }
  }

  // Fallback to localStorage and mock data
  const existing = localStorage.getItem('user_bookings');
  if (!existing) return [];
  
  const bookings: Booking[] = JSON.parse(existing);
  return bookings.map(b => {
    // Find worker from mockData
    let worker = DUMMY_WORKERS.find(w => w.id === b.workerId);
    if (!worker) {
      const localMock = localStorage.getItem("mockWorker");
      if (localMock) {
        const parsed = JSON.parse(localMock);
        if (parsed.id === b.workerId) worker = parsed;
      }
    }
    
    return {
      id: b.id,
      workerName: worker?.name || 'Worker',
      trade: worker?.trade || 'Service',
      date: b.date,
      status: b.status === 'pending' ? 'Pending' : b.status === 'accepted' ? 'Active' : 'Completed',
      amount: worker?.rate || 500
    };
  });
}

export async function getWorkerJobRequests(workerId: string): Promise<any[]> {
  if (isSupabaseConfigured()) {
    try {
      // Select only booking columns — no profiles join to avoid 404 when profiles table is missing
      const { data, error } = await supabase
        .from('bookings')
        .select('id, booking_date, status, amount, customer_id, job_description, duration')
        .eq('worker_id', workerId)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        // Gracefully log and fall through to dummy data
        console.warn("Worker job requests fetch error (falling back to dummy):", error.message);
      } else if (data) {
        return data.map(b => ({
          id: b.id,
          customerName: 'Customer',
          location: 'Local Area',
          description: b.job_description,
          date: b.booking_date,
          duration: b.duration,
          amount: b.amount || 500
        }));
      }
    } catch (error) {
      console.warn("Supabase fetch failed, falling back to mock:", error);
    }
  }

  // Fallback to dummy data
  return [
    { id: 'req_1', customerName: 'Rohan Mehta', location: 'Green Park, New Delhi', description: 'Emergency Plumbing Repair', date: 'Today, 2:00 PM', duration: 'Half Day', amount: 750 },
    { id: 'req_2', customerName: 'Simran Kaur', location: 'Saket, New Delhi', description: 'Wiring Check for AC', date: 'Tomorrow, 10:00 AM', duration: 'Full Day', amount: 800 }
  ];
}
