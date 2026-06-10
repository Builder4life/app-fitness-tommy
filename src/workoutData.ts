export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  note?: string;
  imageSrc?: string;
}

export interface Section {
  title: string;
  exercises: Exercise[];
}

export interface DayWorkout {
  dayIndex: number; // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  dayName: string;
  title: string;
  emoji: string;
  cardio?: string;
  sections: Section[];
  nutritionBanner?: string;
  isRest?: boolean;
  isCardioOnly?: boolean;
}

// dayIndex 0 = Sunday (Domingo)
export const WORKOUTS: DayWorkout[] = [
  {
    dayIndex: 0,
    dayName: 'Domingo',
    title: 'Descanso',
    emoji: '😴',
    sections: [],
    isRest: true,
  },
  {
    dayIndex: 1,
    dayName: 'Lunes',
    title: 'Piernas',
    emoji: '🦵',
    cardio: '15 min cardio suave (antes de entrenar)',
    sections: [
      {
        title: 'Piernas',
        exercises: [
          {
            id: 'globe-squat',
            name: 'Globe Squat',
            sets: 4,
            reps: '12–15',
            note: '3 sets peso moderado + 1 set al fallo',
            imageSrc:
              'https://images.pexels.com/photos/4164761/pexels-photo-4164761.jpeg?auto=compress&cs=tinysrgb&w=800',
          },
          {
            id: 'db-deadlifts',
            name: 'Dumbbell Deadlifts',
            sets: 4,
            reps: '12–15',
            imageSrc:
              'https://images.pexels.com/photos/4162452/pexels-photo-4162452.jpeg?auto=compress&cs=tinysrgb&w=800',
          },
          {
            id: 'lunges',
            name: 'Lunges',
            sets: 4,
            reps: '24 pasos',
            note: '3 sets + 1 set con mancuernas 15 lbs / 30 pasos',
            imageSrc:
              'https://images.pexels.com/photos/4164517/pexels-photo-4164517.jpeg?auto=compress&cs=tinysrgb&w=800',
          },
          {
            id: 'step-ups',
            name: 'Step Ups',
            sets: 3,
            reps: '10–15',
          },
          {
            id: 'crunches',
            name: 'Crunches (Abs)',
            sets: 4,
            reps: '25',
            note: 'Luego de entrenar piernas',
          },
        ],
      },
    ],
    nutritionBanner:
      '🥤 Batido: proteína (mín. 25g) + avena + guineo + canela + peanut butter. 1 hora después: comida con mín. 100g carbos y 200g proteína.',
  },
  {
    dayIndex: 2,
    dayName: 'Martes',
    title: 'Espalda & Tríceps',
    emoji: '💪',
    cardio: '40 min en ayunas',
    sections: [
      {
        title: 'Espalda',
        exercises: [
          {
            id: 'pulldowns',
            name: 'Pulldowns',
            sets: 4,
            reps: '12–15',
            note: 'Controla contracción al bajar, 1 seg',
            imageSrc:
              'https://images.pexels.com/photos/1552249/pexels-photo-1552249.jpeg?auto=compress&cs=tinysrgb&w=800',
          },
          {
            id: 'close-grip-pulldown',
            name: 'Close Grip Pulldown',
            sets: 4,
            reps: '15',
            note: 'Controla el movimiento al bajar',
          },
          {
            id: 'db-rows',
            name: 'Dumbbell Rows',
            sets: 4,
            reps: '10 c/lado',
            note: 'Peso moderado',
          },
          {
            id: 'barbell-rows',
            name: 'Barbell Rows',
            sets: 4,
            reps: '12–15',
          },
        ],
      },
      {
        title: 'Tríceps',
        exercises: [
          {
            id: 'pushdowns',
            name: 'Pushdowns',
            sets: 4,
            reps: '15',
          },
          {
            id: 'db-extension',
            name: 'Dumbbell Extension (sentado)',
            sets: 4,
            reps: '10',
          },
          {
            id: 'dips',
            name: 'Dips',
            sets: 4,
            reps: '15–20',
          },
        ],
      },
    ],
  },
  {
    dayIndex: 3,
    dayName: 'Miércoles',
    title: 'Pecho & Bíceps',
    emoji: '🏋️',
    cardio: '40 min en ayunas',
    sections: [
      {
        title: 'Pecho',
        exercises: [
          {
            id: 'db-press',
            name: 'Dumbbell Press',
            sets: 4,
            reps: '15',
            note: '20 pushups al terminar cada set',
            imageSrc:
              'https://images.pexels.com/photos/3837781/pexels-photo-3837781.jpeg?auto=compress&cs=tinysrgb&w=800',
          },
          {
            id: 'incline-db-press',
            name: 'Incline Dumbbell Press',
            sets: 4,
            reps: '10–12',
            note: '20 pushups al terminar cada set',
          },
          {
            id: 'pec-dec',
            name: 'Pec Dec',
            sets: 4,
            reps: '15',
            note: '20 pushups al terminar cada set',
          },
        ],
      },
      {
        title: 'Bíceps',
        exercises: [
          {
            id: 'barbell-curl',
            name: 'Barbell Curl',
            sets: 4,
            reps: '12–15',
          },
          {
            id: 'alt-db-curl',
            name: 'Alternate Dumbbell Curl',
            sets: 4,
            reps: '10–12',
            note: 'De liviano a pesado, sentado semi-inclinado',
          },
          {
            id: 'concentration-curl',
            name: 'Concentration Curl',
            sets: 4,
            reps: '12–15',
          },
        ],
      },
    ],
  },
  {
    dayIndex: 4,
    dayName: 'Jueves',
    title: 'Hombros & Trapecios',
    emoji: '🏔️',
    cardio: '40 min en ayunas',
    sections: [
      {
        title: 'Hombros',
        exercises: [
          {
            id: 'military-press',
            name: 'Military Press',
            sets: 4,
            reps: '12–15',
            note: 'Peso moderado',
            imageSrc:
              'https://images.pexels.com/photos/1552106/pexels-photo-1552106.jpeg?auto=compress&cs=tinysrgb&w=800',
          },
          {
            id: 'lateral-raises',
            name: 'Lateral Raises',
            sets: 4,
            reps: '15–20',
            note: 'Mancuernas 10–15 lbs',
          },
          {
            id: 'front-lateral-raises',
            name: 'Front Lateral Raises',
            sets: 4,
            reps: '12–15',
            note: 'Mancuernas 15 lbs',
          },
          {
            id: 'bent-over-raises',
            name: 'Bent Over Raises (sentado)',
            sets: 4,
            reps: '15',
            note: 'Mancuernas 15 lbs',
          },
        ],
      },
      {
        title: 'Trapecios',
        exercises: [
          {
            id: 'shrugs',
            name: 'Shrugs',
            sets: 5,
            reps: '15–20',
            note: 'Peso moderado a pesado',
          },
        ],
      },
    ],
  },
  {
    dayIndex: 5,
    dayName: 'Viernes',
    title: 'Cardio',
    emoji: '🏃',
    sections: [],
    isCardioOnly: true,
    cardio: '40 min cardio',
  },
  {
    dayIndex: 6,
    dayName: 'Sábado',
    title: 'Cardio',
    emoji: '🚴',
    sections: [],
    isCardioOnly: true,
    cardio: '40 min cardio',
  },
];

export const SUPPLEMENTS = [
  'NAC/NAD',
  'Multivitaminas',
  'Omega 3',
  'Potasio Glicina',
  'Vit D3 + K2',
  'Ácido Lipídico',
  'Zinc + Vit C',
  'Proteína',
  'Glutamina',
  'Creatina',
];

export const DAY_NAMES_SHORT: Record<number, string> = {
  0: 'Dom',
  1: 'Lun',
  2: 'Mar',
  3: 'Mié',
  4: 'Jue',
  5: 'Vie',
  6: 'Sáb',
};

export const MONTH_NAMES: Record<number, string> = {
  0: 'Enero',
  1: 'Febrero',
  2: 'Marzo',
  3: 'Abril',
  4: 'Mayo',
  5: 'Junio',
  6: 'Julio',
  7: 'Agosto',
  8: 'Septiembre',
  9: 'Octubre',
  10: 'Noviembre',
  11: 'Diciembre',
};
