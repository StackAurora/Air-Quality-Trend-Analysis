import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import AuroraBackground from '../components/common/AuroraBackground'
import AuroraButton from '../components/common/AuroraButton'
import DarkInputField from '../components/common/DarkInputField'
import Header from '../components/Header'

export default function Signin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      navigate('/workspace')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  return (
      <div className="w-screen min-h-screen bg-gray-950 text-white relative overflow-x-hidden">
        <AuroraBackground />
        <Header />

        <div className="relative z-10 flex items-center justify-center min-h-[80vh] px-4">
          <motion.div
              className="w-full max-w-md"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
          >
            <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-8">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  Sign In
                </h1>
                <p className="text-gray-400 mt-2">Access your AirSense workspace</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <DarkInputField
                    type="email"
