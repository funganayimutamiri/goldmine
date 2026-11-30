import { apiClient } from './client'

export interface ProjectSummary {
  id: string
  name: string
  current_step: number
  status: string
  created_at: string | null
  updated_at: string | null
}

export interface ProjectDetail extends ProjectSummary {
  step_data: Record<number, Record<string, unknown>>
}

export const projectsService = {
  async create(name: string): Promise<ProjectSummary> {
    const { data } = await apiClient.post('/projects', { name })
    return data
  },

  async list(): Promise<ProjectSummary[]> {
    const { data } = await apiClient.get('/projects')
    return data.projects
  },

  async get(projectId: string): Promise<ProjectDetail> {
    const { data } = await apiClient.get(`/projects/${projectId}`)
    return data
  },

  async saveStepData(
    projectId: string,
    step: number,
    stepData: Record<string, unknown>,
  ): Promise<void> {
    await apiClient.put(`/projects/${projectId}/data`, {
      step,
      data: stepData,
    })
  },
}
