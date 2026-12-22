export const WORKOUT_TYPES = [
  { id: 'upper', label: 'Upper', fullLabel: 'Upper Body (ส่วนบน)', color: 'sky' },
  { id: 'lower', label: 'Lower', fullLabel: 'Lower Body (ส่วนล่าง)', color: 'violet' },
  { id: 'full', label: 'Full Body', fullLabel: 'Full Body (ทั้งตัว)', color: 'emerald' },
  { id: 'cardio', label: 'Cardio', fullLabel: 'Cardio (คาร์ดิโอ)', color: 'amber' },
  { id: 'rest', label: 'Rest', fullLabel: 'วันพักฟื้น (Rest Day)', color: 'slate' },
]

export const WORKOUT_TYPE_MAP = Object.fromEntries(
  WORKOUT_TYPES.map((t) => [t.id, t]),
)

// dayIndex ใช้มาตรฐาน Date.getDay(): 1=จันทร์ ... 6=เสาร์, 0=อาทิตย์
export const WEEKDAYS = [
  { dayIndex: 1, short: 'จ.', label: 'จันทร์' },
  { dayIndex: 2, short: 'อ.', label: 'อังคาร' },
  { dayIndex: 3, short: 'พ.', label: 'พุธ' },
  { dayIndex: 4, short: 'พฤ.', label: 'พฤหัสบดี' },
  { dayIndex: 5, short: 'ศ.', label: 'ศุกร์' },
  { dayIndex: 6, short: 'ส.', label: 'เสาร์' },
  { dayIndex: 0, short: 'อา.', label: 'อาทิตย์' },
]

export const MUSCLE_GROUPS = [
  'อก',
  'หลัง',
  'ไหล่',
  'แขน',
  'ขา / ก้น',
  'แฮมสตริง / หลังขา',
  'แกนกลางลำตัว',
  'คาร์ดิโอ / หัวใจ',
  'ทั้งตัว',
]

export const DEFAULT_WEEKLY_SCHEDULES = {
  male: {
    1: 'upper',
    2: 'lower',
    3: 'cardio',
    4: 'upper',
    5: 'lower',
    6: 'full',
    0: 'rest',
  },
  female: {
    1: 'lower',
    2: 'upper',
    3: 'cardio',
    4: 'lower',
    5: 'upper',
    6: 'cardio',
    0: 'rest',
  },
}

export const workoutPlans = {
  male: {
    upper: {
      label: 'Upper Day (ส่วนบน)',
      exercises: [
        { id: 'm-u1', name: 'Dumbbell Bench Press', muscle: 'อก', sets: 3, reps: '8-12' },
        { id: 'm-u2', name: 'Dumbbell Row', muscle: 'หลัง', sets: 3, reps: '10-12' },
        { id: 'm-u3', name: 'Overhead Press', muscle: 'ไหล่', sets: 3, reps: '8-10' },
        { id: 'm-u4', name: 'Bicep Curl', muscle: 'แขน', sets: 3, reps: '10-12' },
      ],
    },
    lower: {
      label: 'Lower Day (ส่วนล่าง)',
      exercises: [
        { id: 'm-l1', name: 'Goblet Squat', muscle: 'ขา / ก้น', sets: 3, reps: '10-12' },
        { id: 'm-l2', name: 'Romanian Deadlift', muscle: 'แฮมสตริง / หลังขา', sets: 3, reps: '10-12' },
        { id: 'm-l3', name: 'Walking Lunges', muscle: 'ขา / ก้น', sets: 3, reps: '12/ข้าง' },
        { id: 'm-l4', name: 'Plank', muscle: 'แกนกลางลำตัว', sets: 3, reps: '45-60 วิ' },
      ],
    },
    full: {
      label: 'Full Body (ทั้งตัว)',
      exercises: [
        { id: 'm-f1', name: 'Goblet Squat', muscle: 'ขา / ก้น', sets: 3, reps: '10-12' },
        { id: 'm-f2', name: 'Push-Up', muscle: 'อก', sets: 3, reps: '12-15' },
        { id: 'm-f3', name: 'Dumbbell Row', muscle: 'หลัง', sets: 3, reps: '10-12' },
        { id: 'm-f4', name: 'Dumbbell Shoulder Press', muscle: 'ไหล่', sets: 3, reps: '10' },
      ],
    },
    cardio: {
      label: 'Cardio (คาร์ดิโอ)',
      exercises: [
        { id: 'm-c1', name: 'เดินชัน (Incline Walk)', muscle: 'คาร์ดิโอ / หัวใจ', sets: 1, reps: '30 นาที' },
        { id: 'm-c2', name: 'Mountain Climbers', muscle: 'แกนกลางลำตัว', sets: 3, reps: '40 วิ' },
        { id: 'm-c3', name: 'ยืดเหยียดคูลดาวน์', muscle: 'ทั้งตัว', sets: 1, reps: '10 นาที' },
      ],
    },
  },
  female: {
    upper: {
      label: 'Upper Day (ส่วนบน)',
      exercises: [
        { id: 'f-u1', name: 'Incline Dumbbell Press', muscle: 'อก', sets: 3, reps: '10-12' },
        { id: 'f-u2', name: 'One-Arm Dumbbell Row', muscle: 'หลัง', sets: 3, reps: '10-12' },
        { id: 'f-u3', name: 'Lateral Raise', muscle: 'ไหล่', sets: 3, reps: '12-15' },
        { id: 'f-u4', name: 'Tricep Overhead Extension', muscle: 'แขน', sets: 3, reps: '12' },
      ],
    },
    lower: {
      label: 'Lower Day (ส่วนล่าง)',
      exercises: [
        { id: 'f-l1', name: 'Hip Thrust / Glute Bridge', muscle: 'ขา / ก้น', sets: 3, reps: '12-15' },
        { id: 'f-l2', name: 'Sumo Squat', muscle: 'ขา / ก้น', sets: 3, reps: '10-12' },
        { id: 'f-l3', name: 'Romanian Deadlift', muscle: 'แฮมสตริง / หลังขา', sets: 3, reps: '10-12' },
        { id: 'f-l4', name: 'Dead Bug', muscle: 'แกนกลางลำตัว', sets: 3, reps: '12/ข้าง' },
      ],
    },
    full: {
      label: 'Full Body (ทั้งตัว)',
      exercises: [
        { id: 'f-f1', name: 'Sumo Squat', muscle: 'ขา / ก้น', sets: 3, reps: '12' },
        { id: 'f-f2', name: 'Glute Bridge', muscle: 'ขา / ก้น', sets: 3, reps: '15' },
        { id: 'f-f3', name: 'Dumbbell Row', muscle: 'หลัง', sets: 3, reps: '12' },
        { id: 'f-f4', name: 'Shoulder Press', muscle: 'ไหล่', sets: 3, reps: '10-12' },
      ],
    },
    cardio: {
      label: 'Cardio (คาร์ดิโอ)',
      exercises: [
        { id: 'f-c1', name: 'เดินเร็ว / เดินชัน', muscle: 'คาร์ดิโอ / หัวใจ', sets: 1, reps: '30 นาที' },
        { id: 'f-c2', name: 'Pilates Core Flow', muscle: 'แกนกลางลำตัว', sets: 2, reps: '10 นาที' },
        { id: 'f-c3', name: 'ยืดเหยียดคูลดาวน์', muscle: 'ทั้งตัว', sets: 1, reps: '10 นาที' },
      ],
    },
  },
}

export function cloneWorkoutPlansForProfile(profileId) {
  return structuredClone(workoutPlans[profileId] || workoutPlans.male)
}

export function cloneScheduleForProfile(profileId) {
  return { ...(DEFAULT_WEEKLY_SCHEDULES[profileId] || DEFAULT_WEEKLY_SCHEDULES.male) }
}
