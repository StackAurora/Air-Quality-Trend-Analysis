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
