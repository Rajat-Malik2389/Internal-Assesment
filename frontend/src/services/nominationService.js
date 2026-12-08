import api from './api'

export const nominationService = {
  async createNomination(payload) {
    const response = await api.post('/nominations', payload)
    return response.data.data.nomination
  },

  async getMyNominations(params = {}) {
    const response = await api.get('/nominations/me', { params })
    return response.data.data
  },

  async getAdminNominations(params = {}) {
    const response = await api.get('/admin/nominations', { params })
    return response.data.data
  },

  async updateNominationStatus(id, payload) {
    const response = await api.patch(
      `/admin/nominations/${encodeURIComponent(id)}/status`,
      payload
    )
    return response.data.data.nomination
  },
}
