import { createFileRoute } from '@tanstack/react-router'

import CarPage from '../feature'




export const Route = createFileRoute('/home')({
    component:  CarPage,
})