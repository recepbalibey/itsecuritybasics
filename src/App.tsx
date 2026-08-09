import { Route, Routes } from 'react-router-dom'
import { AppShell } from './layouts/AppShell'
import { Landing } from './pages/Landing'
import { ClassesIndex, ClassOverview } from './pages/Classes'
import { About } from './pages/About'
import { ClassOneLab } from './labs/class-1'
import { DesignSystem } from './pages/DesignSystem'
import { NotFound } from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Landing />} />
        <Route path="classes" element={<ClassesIndex />} />
        <Route path="class/:id" element={<ClassOverview />} />
        <Route path="class/1/lab" element={<ClassOneLab />} />
        <Route path="about" element={<About />} />
        <Route path="design-system" element={<DesignSystem />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}