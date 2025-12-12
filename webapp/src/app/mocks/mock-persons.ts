export interface Person {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  notes?: string;
}

export const MOCK_PERSONS: Person[] = [
  { id: 1, firstName: 'Ion', lastName: 'Popescu', email: 'ion.popescu@example.com', phone: '+40 712 345 678', notes: 'Student anul II' },
  { id: 2, firstName: 'Maria', lastName: 'Ionescu', email: 'maria.ionescu@example.com', phone: '+40 723 456 789', notes: 'Asistent laborator' },
  { id: 3, firstName: 'Andrei', lastName: 'Georgescu', email: 'andrei.georgescu@example.com', phone: '+40 734 567 890', notes: 'Proiect: frontend' }
];
