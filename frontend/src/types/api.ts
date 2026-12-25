export interface ApiMonitor {
  id: number
  name: string
  url: string
  status: 'Online' | 'Offline' | 'Pending'
}