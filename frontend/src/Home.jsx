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
        </motion.div>
      </div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-96 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 blur-3xl rounded-full -z-10" />
    </section>
  );
}

function ServicesSection() {
  const services = [
    { icon: CloudIcon, title: "Data Collection", description: "Real-time air quality data scraping from multiple sources with advanced validation", color: "from-cyan-500 to-blue-500" },
    { icon: BarChartIcon, title: "City Comparison", description: "Compare PM2.5 levels across multiple cities with interactive visualizations", color: "from-purple-500 to-pink-500" },
    { icon: CpuIcon, title: "AI Forecasting", description: "Predict future air quality trends using machine learning models", color: "from-green-500 to-cyan-500" },
    { icon: MessageIcon, title: "AI Assistant", description: "Natural language queries for instant air quality insights and analysis", color: "from-orange-500 to-red-500" },
    { icon: CloudIcon, title: "Report Generation", description: "Automated PDF reports with charts, insights, and recommendations", color: "from-blue-500 to-purple-500" },
  ];

  return (
    <section className="py-20 px-6 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <motion.h2
          className="text-4xl md:text-5xl font-bold text-white mb-4"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Our <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Services</span>
        </motion.h2>
        <motion.p
          className="text-xl text-gray-300 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Comprehensive suite of tools for air quality analysis and environmental monitoring
        </motion.p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service, index) => (
          <motion.div
            key={service.title}
            className="bg-gray-900/40 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 hover:border-cyan-500/30 transition-all duration-300 group"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
