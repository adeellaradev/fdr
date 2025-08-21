export interface City {
    id: number,
    name: string
    state_id: number,
    status: boolean
}

export interface State {
    id: number,
    name: string
    country_id: number,
    status: boolean
}

export interface Country {
    id: number,
    name: string
    code: string,
    status: boolean
}
