import api from './api';
import { Event, FullAssignment } from '../types';

export const eventService = {
  getCurrentEvent: async (): Promise<Event> => {
    const response = await api.get<{ event: Event }>('/events/current');
    return response.data.event;
  },

  createEvent: async (data: {
    name: string;
    budgetLimit: number;
    registrationDeadline: string;
  }): Promise<Event> => {
    const response = await api.post<{ event: Event }>('/events', data);
    return response.data.event;
  },

  updateEvent: async (
    id: string,
    data: {
      name?: string;
      budgetLimit?: number;
      registrationDeadline?: string;
      status?: string;
    }
  ): Promise<Event> => {
    const response = await api.put<{ event: Event }>(`/events/${id}`, data);
    return response.data.event;
  },

  joinEvent: async (): Promise<void> => {
    await api.post('/events/join');
  },

  getParticipants: async (eventId: string): Promise<any[]> => {
    const response = await api.get<{ participants: any[] }>(
      `/events/${eventId}/participants`
    );
    return response.data.participants;
  },

  triggerAssignment: async (eventId: string): Promise<void> => {
    await api.post(`/events/${eventId}/assign`);
  },

  getMyAssignment: async (eventId: string): Promise<any> => {
    const response = await api.get(`/events/${eventId}/assignments/me`);
    return response.data.assignment;
  },

  getAllAssignments: async (eventId: string): Promise<FullAssignment[]> => {
    const response = await api.get<{ assignments: FullAssignment[] }>(
      `/events/${eventId}/assignments`
    );
    return response.data.assignments;
  },

  exportAssignments: (eventId: string): void => {
    window.location.href = `${api.defaults.baseURL}/events/${eventId}/assignments/export`;
  },
};
