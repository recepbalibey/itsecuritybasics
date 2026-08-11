import { Route, Routes } from 'react-router-dom'
import { AppShell } from './layouts/AppShell'
import { Landing } from './pages/Landing'
import { ClassesIndex, ClassOverview } from './pages/Classes'
import { About } from './pages/About'
import { ClassOneLab } from './labs/class-1'
import { ClassTwoLab } from './labs/class-2'
import { ClassThreeLab } from './labs/class-3'
import { ClassFourLab } from './labs/class-4'
import { ClassFiveLab } from './labs/class-5'
import { ClassSixLab } from './labs/class-6'
import { ClassSevenLab } from './labs/class-7'
import { ClassEightLab } from './labs/class-8'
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
        <Route path="class/2/lab" element={<ClassTwoLab />} />
        <Route path="class/3/lab" element={<ClassThreeLab />} />
        <Route path="class/4/lab" element={<ClassFourLab />} />
        <Route path="class/5/lab" element={<ClassFiveLab />} />
        <Route path="class/6/lab" element={<ClassSixLab />} />
        <Route path="class/7/lab" element={<ClassSevenLab />} />
        <Route path="class/8/lab" element={<ClassEightLab />} />
        <Route path="about" element={<About />} />
        <Route path="design-system" element={<DesignSystem />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}