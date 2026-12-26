import type {
    ApiMonitor,
    MonitorCreate
} from '../types/api'

const BASE_URL = import.meta.env.VITE_API_BASE_URL


// ==========================================
// 1. GET ALL API MONITORS
// ==========================================

export async function getMonitors(): Promise<ApiMonitor[]> {

    const response = await fetch(`${BASE_URL}/monitors`)

    if (!response.ok) {
        throw new Error(
            `Failed to retrieve API monitors (${response.status})`
        )
    }

    return await response.json()
}


// ==========================================
// 2. CREATE API MONITOR
// ==========================================

export async function createMonitor(
    monitor: MonitorCreate
): Promise<ApiMonitor> {

    const response = await fetch(`${BASE_URL}/monitors`, {

        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(monitor)
    })

    if (!response.ok) {
        throw new Error(
            `Failed to register API monitor (${response.status})`
        )
    }

    return await response.json()
}

// ==========================================
// 3. UPDATE API MONITOR
// ==========================================

export async function updateMonitor(
    id: string,
    monitor: MonitorCreate
): Promise<ApiMonitor> {

    const response = await fetch(
        `${BASE_URL}/monitors/${id}`,
        {
            method: 'PUT',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(monitor)
        }
    )

    if (!response.ok) {
        throw new Error(
            `Failed to update API monitor (${response.status})`
        )
    }

    return await response.json()
}

// ==========================================
// 4. DELETE API MONITOR
// ==========================================

export async function deleteMonitor(
    id: string
): Promise<void> {

    const response = await fetch(
        `${BASE_URL}/monitors/${id}`,
        {
            method: 'DELETE'
        }
    )

    if (!response.ok) {
        throw new Error(
            `Failed to delete API monitor (${response.status})`
        )
    }
}