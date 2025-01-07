import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GlassPanel from '../common/GlassPanel'
import DarkInputField from '../common/DarkInputField'
import AuroraButton from '../common/AuroraButton'
import GlowyKpi from '../common/GlowyKpi'
import { ForecastCombinedChart, ForecastIndividualCharts } from '../charts/ForecastChart'
import { fmtPM } from '../../utils/formatters'
import ValidationModal from '../common/ValidationModal'

export default function ForecastTab({
                                      fcInput, setFcInput,
                                      horizon, setHorizon,
                                      trainDays, setTrainDays,
                                      doForecast, fcLoading, fcRes,
                                      forecastChartData, forecastCities,
                                      showCI, setShowCI,
                                      fcCombined, setFcCombined,
                                      userPlan
                                    }) {
  const [showValidationModal, setShowValidationModal] = useState(false)
  const [validationData, setValidationData] = useState({})

  const getMaxDays = (plan, field) => {
    const limits = {
      free: {
        'Forecast Horizon (days)': 7,
        'Training Window (days)': 7
      },
      pro: {
        'Forecast Horizon (days)': 7,
        'Training Window (days)': 30
      },
      enterprise: {
        'Forecast Horizon (days)': 30,
        'Training Window (days)': 90
      }
    }
    return limits[plan?.toLowerCase()]?.[field] || limits.free[field] || 7
  }

  const handleHorizonChange = (value) => {
    const maxAllowed = getMaxDays(userPlan, 'Forecast Horizon (days)')
    const newValue = +value

    if (newValue > maxAllowed) {
      setValidationData({
        currentValue: newValue,
        maxValue: maxAllowed,
        plan: userPlan,
        fieldName: 'Forecast Horizon (days)'
      })
      setShowValidationModal(true)
      return
    }

    setHorizon(newValue)
  }

  const handleTrainDaysChange = (value) => {
    const maxAllowed = getMaxDays(userPlan, 'Training Window (days)')
    const newValue = +value

    if (newValue > maxAllowed) {
      setValidationData({
        currentValue: newValue,
        maxValue: maxAllowed,
        plan: userPlan,
        fieldName: 'Training Window (days)'
      })
      setShowValidationModal(true)
      return
    }

    setTrainDays(newValue)
  }
  const [reportLoading, setReportLoading] = useState(false)
  const navigate = useNavigate()

  return (
      <GlassPanel
          title="AI-Powered Forecasting"
          index={2}
          right={
            <div className="flex items-center gap-2 text-sm">
              <label className="flex items-center gap-2 text-gray-400 bg-gray-800/50 px-3 py-2 rounded-lg">
                <input
                    type="checkbox"
                    checked={showCI}
                    onChange={(e) => setShowCI(e.target.checked)}
                    className="w-4 h-4 text-cyan-500 rounded focus:ring-cyan-500 bg-gray-700 border-gray-600"
                />
                Show Confidence Intervals
              </label>
              <label className="flex items-center gap-2 text-gray-400 bg-gray-800/50 px-3 py-2 rounded-lg">
                <input
                    type="checkbox"
                    checked={fcCombined}
                    onChange={(e) => setFcCombined(e.target.checked)}
                    className="w-4 h-4 text-cyan-500 rounded focus:ring-cyan-500 bg-gray-700 border-gray-600"
                />
                Show Combined Chart
              </label>
            </div>
          }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end gap-4">
            <DarkInputField
                label="Cities to Forecast"
                value={fcInput}
                onChange={(e) => setFcInput(e.target.value)}
                className="flex-1 min-w-[300px]"
                placeholder="Colombo,Kandy,Galle"
            />
            <DarkInputField
