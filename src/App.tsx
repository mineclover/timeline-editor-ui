import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PropertyListPage } from './pages/PropertyListPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { TimelinePlayground } from './pages/TimelinePlayground';
import './App.scss';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PropertyListPage />} />
        <Route path="/property/:propertyName" element={<PropertyDetailPage />} />
        <Route path="/playground" element={<TimelinePlayground />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
