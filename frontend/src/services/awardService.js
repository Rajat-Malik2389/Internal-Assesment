import api from './api'

export const awardService = {
  async getPublicAwards(params = {}) {
    const response = await api.get('/awards', { params })
    return response.data.data
  },

  async getAdminAwards(params = {}) {
    const response = await api.get('/admin/awards', { params })
    return response.data.data
  },

  async createAward(payload) {
    const response = await api.post('/admin/awards', payload)
    return response.data.data.award
  },

  async updateAward(id, payload) {
    const response = await api.patch(
      `/admin/awards/${encodeURIComponent(id)}`,
      payload
    )
    return response.data.data.award
  },
}
