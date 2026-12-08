import './App.css';
import "bootstrap-icons/font/bootstrap-icons.css";
import Navbar from './project/Navbar';
import Footer from './project/Footer';
import { Route, Routes } from 'react-router-dom';
import Home from './project/Home';
import About from './project/About';
import Academics from './project/Academics';
import Activities from './project/Activities';
import Contact from './project/Contact';
import ImageSlider from './project/ImageSlider';
import ImageSwapper from './project/ImageSwapper';
import HolisticSection from './project/HolisticSection';
import ContactPage from './project/Contact';
import Faculty from  './project/Faculty';
import AdminLogin from './project/AdminLogin';
import AdminDashboard from "./AdminComponents/AdminDashboard";
import AllImages from "./AdminComponents/AllImages";
import SliderManagement from "./AdminComponents/SliderManagement";
import SwapperManagement from "./AdminComponents/SwapperManagement";
import ActivityManagement from "./AdminComponents/ActivityManagement";
import LatestUpdates from "./AdminComponents/LatestUpdates";
import FacultyManagement from "./AdminComponents/FacultyManagement";
import CelebrationsManagement from "./AdminComponents/CelebrationsManagement";
import HomeBannerManagement from "./AdminComponents/HomeBannerManagement";
import VideosManagement from "./AdminComponents/VideosManagement";
function App() {
  return (
    <>
      <Navbar />
      <Routes>
        
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/imageslider" element={<ImageSlider />} />
        <Route path="/imageswaper" element={<ImageSwapper />} />
        <Route path="/academic" element={<Academics />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/facultypage" element={<Faculty />} />
         <Route path="/holisticsection" element={<HolisticSection/>} />
        <Route path="/academics" element={<Academics />} />
        <Route path="/activities" element={<Activities />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<h1>Page Not Found</h1>} />
        <Route path="/admin-login" element={<AdminLogin/>}/>
        <Route path="/admin-dashboard" element={<AdminDashboard/>}/>
        <Route path="/Admin-All_Images" element={<AllImages/>}/>
 <Route path="/admin" element={<AdminDashboard />} />

        {/* Separate Admin Management Pages */}
        <Route path="/admin/images" element={<AllImages />} />
        <Route path="/admin/slider" element={<SliderManagement />} />
        <Route path="/admin/swapper" element={<SwapperManagement />} />
        <Route path="/admin/activity" element={<ActivityManagement />} />
        <Route path="/admin/latest" element={<LatestUpdates />} />
        <Route path="/admin/faculty" element={<FacultyManagement />} />
        <Route path="/admin/celebrations" element={<CelebrationsManagement />} />
        <Route path="/admin/homebanner" element={<HomeBannerManagement />} />
<Route path="/admin/Videos" element={<VideosManagement/>}/>
      
      </Routes>
      <Footer />
    </>
  );
}

export default App;
