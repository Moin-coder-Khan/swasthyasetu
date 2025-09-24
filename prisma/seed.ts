// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import { UserRole, AppointmentStatus, AppointmentType } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create Users
  const patient1 = await prisma.user.create({
    data: {
      name: 'Rajesh Kumar',
      email: 'rajesh@example.com',
      role: UserRole.PATIENT,
      phone: '+919876543210',
      address: '123 Main Street, Nabha',
      village: 'Nabha',
      age: 45,
      gender: 'Male',
      bloodGroup: 'B+',
    },
  })

  const patient2 = await prisma.user.create({
    data: {
      name: 'Priya Singh',
      email: 'priya@example.com',
      role: UserRole.PATIENT,
      phone: '+919876543211',
      address: '456 Park Avenue, Patiala',
      village: 'Patiala',
      age: 32,
      gender: 'Female',
      bloodGroup: 'O+',
    },
  })

  const doctor1 = await prisma.user.create({
    data: {
      name: 'Dr. Rajesh Sharma',
      email: 'dr.rajesh@example.com',
      role: UserRole.DOCTOR,
      specialization: 'Cardiologist',
      licenseNumber: 'MC12345',
      experience: 15,
      qualification: 'MD, DM Cardiology',
      phone: '+919876543212',
    },
  })

  const doctor2 = await prisma.user.create({
    data: {
      name: 'Dr. Priya Singh',
      email: 'dr.priya@example.com',
      role: UserRole.DOCTOR,
      specialization: 'Gynecologist',
      licenseNumber: 'MC12346',
      experience: 12,
      qualification: 'MD, DNB Obstetrics & Gynecology',
      phone: '+919876543213',
    },
  })

  const doctor3 = await prisma.user.create({
    data: {
      name: 'Dr. Amit Patel',
      email: 'dr.amit@example.com',
      role: UserRole.DOCTOR,
      specialization: 'Pediatrician',
      licenseNumber: 'MC12347',
      experience: 10,
      qualification: 'MD Pediatrics',
      phone: '+919876543214',
    },
  })

  const doctor4 = await prisma.user.create({
    data: {
      name: 'Dr. Sunita Reddy',
      email: 'dr.sunita@example.com',
      role: UserRole.DOCTOR,
      specialization: 'Dermatologist',
      licenseNumber: 'MC12348',
      experience: 8,
      qualification: 'MD Dermatology',
      phone: '+919876543215',
    },
  })

  const doctor5 = await prisma.user.create({
    data: {
      name: 'Dr. Vikram Mehta',
      email: 'dr.vikram@example.com',
      role: UserRole.DOCTOR,
      specialization: 'Orthopedic Surgeon',
      licenseNumber: 'MC12349',
      experience: 18,
      qualification: 'MS Orthopedics, MCh',
      phone: '+919876543216',
    },
  })

  // Create Pharmacies
  const pharmacy1 = await prisma.pharmacy.create({
    data: {
      name: 'City Medical Store',
      address: '123 Market Road, Nabha',
      phone: '+919876543217',
      email: 'citymedical@example.com',
      village: 'Nabha',
      latitude: 30.3752,
      longitude: 76.1322,
    },
  })

  const pharmacy2 = await prisma.pharmacy.create({
    data: {
      name: 'Wellness Pharmacy',
      address: '456 Hospital Road, Patiala',
      phone: '+919876543218',
      email: 'wellness@example.com',
      village: 'Patiala',
      latitude: 30.3398,
      longitude: 76.3869,
    },
  })

  const pharmacy3 = await prisma.pharmacy.create({
    data: {
      name: 'Health Plus',
      address: '789 Main Street, Samana',
      phone: '+919876543219',
      email: 'healthplus@example.com',
      village: 'Samana',
      latitude: 30.1500,
      longitude: 76.2000,
    },
  })

  // Create Medicines
  const medicine1 = await prisma.medicine.create({
    data: {
      name: 'Paracetamol 500mg',
      description: 'Used to treat mild to moderate pain and fever',
      category: 'Pain Relief',
    },
  })

  const medicine2 = await prisma.medicine.create({
    data: {
      name: 'Ibuprofen 400mg',
      description: 'Nonsteroidal anti-inflammatory drug (NSAID)',
      category: 'Pain Relief',
    },
  })

  const medicine3 = await prisma.medicine.create({
    data: {
      name: 'Azithromycin 250mg',
      description: 'Antibiotic used to treat various bacterial infections',
      category: 'Antibiotics',
    },
  })

  const medicine4 = await prisma.medicine.create({
    data: {
      name: 'Cetirizine 10mg',
      description: 'Antihistamine used to relieve allergy symptoms',
      category: 'Antihistamines',
    },
  })

  const medicine5 = await prisma.medicine.create({
    data: {
      name: 'Vitamin D3 1000 IU',
      description: 'Vitamin D supplement for bone health',
      category: 'Supplements',
    },
  })

  const medicine6 = await prisma.medicine.create({
    data: {
      name: 'Metformin 500mg',
      description: 'Oral diabetes medicine that helps control blood sugar levels',
      category: 'Diabetes',
    },
  })

  const medicine7 = await prisma.medicine.create({
    data: {
      name: 'Amlodipine 5mg',
      description: 'Calcium channel blocker used to treat high blood pressure',
      category: 'Cardiovascular',
    },
  })

  const medicine8 = await prisma.medicine.create({
    data: {
      name: 'Omeprazole 20mg',
      description: 'Proton pump inhibitor that reduces stomach acid',
      category: 'Gastrointestinal',
    },
  })

  // Create PharmacyMedicines
  await prisma.pharmacyMedicine.create({
    data: {
      pharmacyId: pharmacy1.id,
      medicineId: medicine1.id,
      price: 15.99,
      inStock: true,
      quantity: 100,
    },
  })

  await prisma.pharmacyMedicine.create({
    data: {
      pharmacyId: pharmacy1.id,
      medicineId: medicine2.id,
      price: 25.99,
      inStock: true,
      quantity: 50,
    },
  })

  await prisma.pharmacyMedicine.create({
    data: {
      pharmacyId: pharmacy1.id,
      medicineId: medicine3.id,
      price: 89.99,
      inStock: true,
      quantity: 30,
    },
  })

  await prisma.pharmacyMedicine.create({
    data: {
      pharmacyId: pharmacy2.id,
      medicineId: medicine1.id,
      price: 16.99,
      inStock: true,
      quantity: 80,
    },
  })

  await prisma.pharmacyMedicine.create({
    data: {
      pharmacyId: pharmacy2.id,
      medicineId: medicine4.id,
      price: 45.99,
      inStock: true,
      quantity: 60,
    },
  })

  await prisma.pharmacyMedicine.create({
    data: {
      pharmacyId: pharmacy2.id,
      medicineId: medicine5.id,
      price: 29.99,
      inStock: true,
      quantity: 40,
    },
  })

  await prisma.pharmacyMedicine.create({
    data: {
      pharmacyId: pharmacy3.id,
      medicineId: medicine6.id,
      price: 35.99,
      inStock: true,
      quantity: 70,
    },
  })

  await prisma.pharmacyMedicine.create({
    data: {
      pharmacyId: pharmacy3.id,
      medicineId: medicine7.id,
      price: 42.99,
      inStock: true,
      quantity: 55,
    },
  })

  await prisma.pharmacyMedicine.create({
    data: {
      pharmacyId: pharmacy3.id,
      medicineId: medicine8.id,
      price: 38.99,
      inStock: true,
      quantity: 45,
    },
  })

  // Create Appointments
  const appointment1 = await prisma.appointment.create({
    data: {
      patientId: patient1.id,
      doctorId: doctor1.id,
      scheduledAt: new Date(Date.now() + 86400000), // Tomorrow
      duration: 30,
      status: AppointmentStatus.SCHEDULED,
      type: AppointmentType.VIDEO_CALL,
      reason: 'Routine heart checkup',
      meetingLink: 'https://meet.jit.si/swasthyasetu-abc123',
    },
  })

  const appointment2 = await prisma.appointment.create({
    data: {
      patientId: patient2.id,
      doctorId: doctor2.id,
      scheduledAt: new Date(Date.now() + 172800000), // Day after tomorrow
      duration: 30,
      status: AppointmentStatus.CONFIRMED,
      type: AppointmentType.VIDEO_CALL,
      reason: 'Pregnancy consultation',
      meetingLink: 'https://meet.jit.si/swasthyasetu-def456',
    },
  })

  const appointment3 = await prisma.appointment.create({
    data: {
      patientId: patient1.id,
      doctorId: doctor3.id,
      scheduledAt: new Date(Date.now() - 86400000), // Yesterday
      duration: 30,
      status: AppointmentStatus.COMPLETED,
      type: AppointmentType.VIDEO_CALL,
      reason: 'Child fever consultation',
      meetingLink: 'https://meet.jit.si/swasthyasetu-ghi789',
    },
  })

  // Create Medical Records
  await prisma.medicalRecord.create({
    data: {
      userId: patient1.id,
      title: 'Annual Health Checkup',
      description: 'Complete health examination including blood tests and ECG',
      diagnosis: 'Hypertension',
      treatment: 'Lifestyle modifications and medication',
      prescription: 'Amlodipine 5mg once daily',
      notes: 'Patient advised to reduce salt intake and exercise regularly',
      attachments: ['blood_report.pdf', 'ecg_report.pdf'],
    },
  })

  await prisma.medicalRecord.create({
    data: {
      userId: patient2.id,
      title: 'Pregnancy Checkup',
      description: 'First trimester pregnancy examination',
      diagnosis: 'Normal pregnancy',
      treatment: 'Regular prenatal care',
      prescription: 'Folic acid 400mg daily',
      notes: 'Patient advised to take prenatal vitamins and attend regular checkups',
      attachments: ['ultrasound_report.pdf'],
    },
  })

  await prisma.medicalRecord.create({
    data: {
      userId: patient1.id,
      title: 'Fever Treatment',
      description: 'Consultation for high fever and body pain',
      diagnosis: 'Viral fever',
      treatment: 'Rest and medication',
      prescription: 'Paracetamol 500mg three times daily for 3 days',
      notes: 'Patient advised to stay hydrated and monitor temperature',
      attachments: ['prescription.pdf'],
    },
  })

  // Create Health Reports
  await prisma.healthReport.create({
    data: {
      userId: patient1.id,
      doctorId: doctor1.id,
      title: 'Blood Test Results',
      description: 'Complete blood count and lipid profile',
      reportType: 'Blood Test',
      fileUrl: '/files/blood_test.pdf',
    },
  })

  await prisma.healthReport.create({
    data: {
      userId: patient2.id,
      doctorId: doctor2.id,
      title: 'Ultrasound Report',
      description: 'First trimester ultrasound',
      reportType: 'Ultrasound',
      fileUrl: '/files/ultrasound.pdf',
    },
  })

  // Create Symptom Checks
  await prisma.symptomCheck.create({
    data: {
      userId: patient1.id,
      symptoms: ['fever', 'headache', 'body pain'],
      aiResponse: '{"conditions": ["Viral fever", "Common cold"], "severity": "MEDIUM", "recommendations": ["Rest", "Hydration", "Paracetamol for fever"], "warningSigns": ["High fever persisting for more than 3 days", "Difficulty breathing"]}',
      severity: 'MEDIUM',
    },
  })

  await prisma.symptomCheck.create({
    data: {
      userId: patient2.id,
      symptoms: ['nausea', 'fatigue', 'missed period'],
      aiResponse: '{"conditions": ["Pregnancy", "Hormonal imbalance"], "severity": "LOW", "recommendations": ["Pregnancy test", "Consult gynecologist"], "warningSigns": ["Severe abdominal pain", "Heavy bleeding"]}',
      severity: 'LOW',
    },
  })

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })