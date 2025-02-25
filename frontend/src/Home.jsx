import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import AuroraBackground from "./components/common/AuroraBackground";
import AuroraButton from "./components/common/AuroraButton";
import Header from "./components/Header";
import CloudIcon from "./components/common/icons/CloudIcon";
import BarChartIcon from "./components/common/icons/BarChartIcon";
import CpuIcon from "./components/common/icons/CpuIcon";
import MessageIcon from "./components/common/icons/MessageIcon";
import LiquidEther from "./components/LiquidEther.jsx";

export default function Home() {
  const navigate = useNavigate();
  
  const handleNavigateToWorkspace = () => {
    navigate('/workspace');
  };

  return (
    <div className="w-screen min-h-screen bg-gray-950 text-white relative overflow-x-hidden">
      <AuroraBackground />
      <Header />
      <HeroSection onNavigateToWorkspace={handleNavigateToWorkspace} />
      <ServicesSection />
      <PricingSection onNavigateToWorkspace={handleNavigateToWorkspace} />
      <FAQSection />
      <Footer />
    </div>
  );
}

function HeroSection({ onNavigateToWorkspace }) {
  return (
    <section className="relative py-40 px-6 max-w-7xl mx-auto h-[800px] overflow-hidden">
      {/* LiquidEther Background */}
      <div className="absolute top-0 left-0 w-full h-full -z-10">
        <LiquidEther
            colors={[ '#5227FF', '#FF9FFC', '#B19EEF' ]}
            mouseForce={20}
            cursorSize={100}
            isViscous={false}
            viscous={30}
            iterationsViscous={32}
            iterationsPoisson={32}
