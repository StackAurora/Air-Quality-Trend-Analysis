import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useRef } from 'react'

export default function ValidationModal({ isOpen, onClose, title, message, currentValue, maxValue, plan, fieldName }) {
  const modalRef = useRef(null)

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const getPlanLimits = (plan) => {
    const limits = {
      free: {
        'Days to Scrape': 7,
        'Analysis Period (days)': 7,
        'Forecast Horizon (days)': 7,
        'Training Window (days)': 7
      },
      pro: {
        'Days to Scrape': 30,
        'Analysis Period (days)': 30,
        'Forecast Horizon (days)': 7,
        'Training Window (days)': 30
      },
      enterprise: {
        'Days to Scrape': 90,
        'Analysis Period (days)': 90,
        'Forecast Horizon (days)': 30,
        'Training Window (days)': 90
      }
    }
    return limits[plan?.toLowerCase()] || limits.free
  }

  const limits = getPlanLimits(plan)
  const maxAllowed = limits[fieldName] || 7

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
