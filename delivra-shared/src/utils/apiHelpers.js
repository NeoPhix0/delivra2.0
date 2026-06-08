/**
 * Utilitaires pour l'API
 */

/**
 * Formate les paramètres de pagination
 */
export const getPaginationParams = (page = 1, limit = 10) => ({
  page: Math.max(1, page),
  limit: Math.max(1, Math.min(limit, 100)),
});

/**
 * Formate les paramètres de filtrage par date
 */
export const getDateRangeParams = (startDate, endDate) => ({
  start_date: startDate?.toISOString?.() || startDate,
  end_date: endDate?.toISOString?.() || endDate,
});

/**
 * Gère les erreurs d'API standardisées
 */
export const handleApiError = (error) => {
  const errorData = {
    message: 'Une erreur est survenue',
    code: 'UNKNOWN_ERROR',
    status: 500,
  };

  if (error.response) {
    // Erreur retournée par le serveur
    errorData.status = error.response.status;
    errorData.message =
      error.response.data?.message || error.response.data?.error || errorData.message;
    errorData.code = error.response.data?.code || 'API_ERROR';
    errorData.data = error.response.data?.data;
  } else if (error.request) {
    // Pas de réponse du serveur
    errorData.message = 'Pas de connexion avec le serveur';
    errorData.code = 'NO_RESPONSE';
  } else if (error.message) {
    // Erreur client
    errorData.message = error.message;
  }

  return errorData;
};

/**
 * Crée un FormData pour l'upload de fichiers
 */
export const createFormData = (data) => {
  const formData = new FormData();

  Object.keys(data).forEach((key) => {
    if (Array.isArray(data[key])) {
      data[key].forEach((item, index) => {
        formData.append(`${key}[${index}]`, item);
      });
    } else if (data[key] !== null && data[key] !== undefined) {
      formData.append(key, data[key]);
    }
  });

  return formData;
};

/**
 * Valide les paramètres de recherche
 */
export const validateSearchParams = (params) => {
  const validated = {};

  if (params.query && typeof params.query === 'string') {
    validated.query = params.query.trim();
  }

  if (params.page) {
    validated.page = Math.max(1, parseInt(params.page, 10));
  }

  if (params.limit) {
    validated.limit = Math.min(100, Math.max(1, parseInt(params.limit, 10)));
  }

  return validated;
};

export default {
  getPaginationParams,
  getDateRangeParams,
  handleApiError,
  createFormData,
  validateSearchParams,
};
