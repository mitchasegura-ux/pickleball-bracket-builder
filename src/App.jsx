import React from 'react'
import useStore from './store/useStore'
import SetupForm from './components/SetupForm'
import ScheduleView from './components/ScheduleView'

export default function App() {
  const schedule = useStore(s => s.schedule)
  return schedule ? <ScheduleView /> : <SetupForm />
}
