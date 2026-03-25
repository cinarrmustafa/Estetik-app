export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            clinics: {
                Row: {
                    id: string
                    name: string
                    phone: string | null
                    whatsapp_phone: string | null
                    address: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    name: string
                    phone?: string | null
                    whatsapp_phone?: string | null
                    address?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    name?: string
                    phone?: string | null
                    whatsapp_phone?: string | null
                    address?: string | null
                    created_at?: string
                }
            }
            doctors: {
                Row: {
                    id: string
                    clinic_id: string
                    name: string
                    phone: string | null
                    email: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    clinic_id: string
                    name: string
                    phone?: string | null
                    email?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    clinic_id?: string
                    name?: string
                    phone?: string | null
                    email?: string | null
                    created_at?: string
                }
            }
            patients: {
                Row: {
                    id: string
                    clinic_id: string
                    name: string
                    phone: string | null
                    email: string | null
                    birth_date: string | null
                    notes: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    clinic_id: string
                    name: string
                    phone?: string | null
                    email?: string | null
                    birth_date?: string | null
                    notes?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    clinic_id?: string
                    name?: string
                    phone?: string | null
                    email?: string | null
                    birth_date?: string | null
                    notes?: string | null
                    created_at?: string
                }
            }
            treatments: {
                Row: {
                    id: string
                    patient_id: string
                    doctor_id: string | null
                    clinic_id: string
                    treatment_type: string
                    treatment_name: string | null
                    product_used: string | null
                    amount: number | null
                    treatment_date: string
                    next_session_date: string | null
                    notes: string | null
                    status: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    patient_id: string
                    doctor_id?: string | null
                    clinic_id: string
                    treatment_type: string
                    treatment_name?: string | null
                    product_used?: string | null
                    amount?: number | null
                    treatment_date: string
                    next_session_date?: string | null
                    notes?: string | null
                    status?: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    patient_id?: string
                    doctor_id?: string | null
                    clinic_id?: string
                    treatment_type?: string
                    treatment_name?: string | null
                    product_used?: string | null
                    amount?: number | null
                    treatment_date?: string
                    next_session_date?: string | null
                    notes?: string | null
                    status?: string
                    created_at?: string
                }
            }
            messages: {
                Row: {
                    id: string
                    treatment_id: string | null
                    patient_id: string
                    clinic_id: string
                    message_type: string
                    message_text: string
                    direction: string
                    status: string
                    scheduled_at: string | null
                    sent_at: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    treatment_id?: string | null
                    patient_id: string
                    clinic_id: string
                    message_type: string
                    message_text: string
                    direction?: string
                    status?: string
                    scheduled_at?: string | null
                    sent_at?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    treatment_id?: string | null
                    patient_id?: string
                    clinic_id?: string
                    message_type?: string
                    message_text?: string
                    direction?: string
                    status?: string
                    scheduled_at?: string | null
                    sent_at?: string | null
                    created_at?: string
                }
            }
            doctor_alerts: {
                Row: {
                    id: string
                    treatment_id: string | null
                    doctor_id: string | null
                    patient_id: string
                    clinic_id: string
                    alert_type: string
                    alert_message: string
                    patient_message: string | null
                    status: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    treatment_id?: string | null
                    doctor_id?: string | null
                    patient_id: string
                    clinic_id: string
                    alert_type: string
                    alert_message: string
                    patient_message?: string | null
                    status?: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    treatment_id?: string | null
                    doctor_id?: string | null
                    patient_id?: string
                    clinic_id?: string
                    alert_type?: string
                    alert_message?: string
                    patient_message?: string | null
                    status?: string
                    created_at?: string
                }
            }
            message_templates: {
                Row: {
                    id: string
                    clinic_id: string | null
                    treatment_type: string
                    message_type: string
                    template_text: string
                    delay_hours: number
                    is_active: boolean
                    created_at: string
                }
                Insert: {
                    id?: string
                    clinic_id?: string | null
                    treatment_type: string
                    message_type: string
                    template_text: string
                    delay_hours: number
                    is_active?: boolean
                    created_at?: string
                }
                Update: {
                    id?: string
                    clinic_id?: string | null
                    treatment_type?: string
                    message_type?: string
                    template_text?: string
                    delay_hours?: number
                    is_active?: boolean
                    created_at?: string
                }
            }
        }
    }
}

// Convenience types
export type Clinic = Database['public']['Tables']['clinics']['Row']
export type Doctor = Database['public']['Tables']['doctors']['Row']
export type Patient = Database['public']['Tables']['patients']['Row']
export type Treatment = Database['public']['Tables']['treatments']['Row']
export type Message = Database['public']['Tables']['messages']['Row']
export type DoctorAlert = Database['public']['Tables']['doctor_alerts']['Row']
export type MessageTemplate = Database['public']['Tables']['message_templates']['Row']

export type TreatmentType =
    | 'Dudak Dolgusu'
    | 'Botoks'
    | 'Çene Dolgusu'
    | 'Yüz Dolgusu'
    | 'Burun Dolgusu'
    | 'Elmacık Kemiği Dolgusu'
    | 'Göz Altı Dolgusu'
    | 'Alın Dolgusu'
    | 'PRP'
    | 'Mezoterapi'
    | 'Diğer'

export const TREATMENT_TYPES: TreatmentType[] = [
    'Dudak Dolgusu',
    'Botoks',
    'Çene Dolgusu',
    'Yüz Dolgusu',
    'Burun Dolgusu',
    'Elmacık Kemiği Dolgusu',
    'Göz Altı Dolgusu',
    'Alın Dolgusu',
    'PRP',
    'Mezoterapi',
    'Diğer',
]

export const MESSAGE_STATUS_LABELS: Record<string, string> = {
    pending: 'Bekliyor',
    sent: 'Gönderildi',
    delivered: 'İletildi',
    read: 'Okundu',
    failed: 'Başarısız',
}

export const ALERT_STATUS_LABELS: Record<string, string> = {
    new: 'Yeni',
    seen: 'Görüldü',
    resolved: 'Çözüldü',
}
