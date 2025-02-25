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
            resolution={0.5}
            isBounce={false}
            autoDemo={true}
            autoSpeed={0.5}
            autoIntensity={2.2}
            takeoverDuration={0.25}
            autoResumeDelay={3000}
            autoRampDuration={0.6}
            className="w-full h-full"
        />
      </div>
      
      <div className="text-center space-y-8 relative z-10">
        <motion.h1
          className="text-5xl md:text-7xl font-bold"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
            Intelligent Air Quality
          </span>
          <br />
          <span className="text-white">Analytics Platform</span>
        </motion.h1>
        <motion.p
          className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Advanced AI-powered platform for real-time air quality monitoring,
          predictive forecasting, and comprehensive environmental analytics.
          Make data-driven decisions for healthier cities.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <AuroraButton onClick={onNavigateToWorkspace} variant="primary" className="text-lg px-8 py-4">
            Start Analyzing
          </AuroraButton>
