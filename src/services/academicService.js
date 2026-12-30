import { generateId } from '../utils/helpers';
import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
} from './supabaseService';

// --- Program ---
export const getPrograms = () => listRecords('programs');
export const createProgram = (payload) =>
  createRecord('programs', payload, generateId('program'));
export const updateProgram = (id, payload) => updateRecord('programs', id, payload);
export const deleteProgram = (id) => deleteRecord('programs', id);

// --- Ekstrakurikuler ---
export const getExtracurriculars = () => listRecords('extracurriculars');
export const createExtracurricular = (payload) =>
  createRecord('extracurriculars', payload, generateId('ekskul'));
export const updateExtracurricular = (id, payload) =>
  updateRecord('extracurriculars', id, payload);
export const deleteExtracurricular = (id) =>
  deleteRecord('extracurriculars', id);

// --- Prestasi ---
export const getAchievements = () => listRecords('achievements');
export const createAchievement = (payload) =>
  createRecord('achievements', payload, generateId('prestasi'));
export const updateAchievement = (id, payload) =>
  updateRecord('achievements', id, payload);
export const deleteAchievement = (id) => deleteRecord('achievements', id);
