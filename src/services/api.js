// services/api.js - PRODUCTION VERSION
import * as live from './liveApi.js';

// Always use live API - no more mock fallback
export const api = live;
export default api;