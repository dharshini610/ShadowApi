export interface ApiMonitor {
    id: string;
    name: string;
    url: string;
    status: 'Online' | 'Offline' | 'Pending';
}

export interface MonitorCreate {
    name: string;
    url: string;
}